# Deploys one commit's images to ECS: registers the three task definitions, creates the two
# services the first time and updates them after that, points the daily ingestion
# schedule at the new ingest revision, and waits until both services run the new tasks.
# GitHub Actions runs it after every push to main (.github/workflows/ci.yml).
# By hand, from the repo root after `aws login` and .\scripts\push-images.ps1:
#   .\infra\aws\deploy.ps1
param(
    [string]$Tag = (git rev-parse --short HEAD),
    [string]$Region = "us-east-1",
    [string]$DbName = "courtvision",
    [string]$Domain = "courtvision.live"
)
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

# ── Look up everything the task definitions and services need, by name ──
$account = aws sts get-caller-identity --query Account --output text; Assert-Ok "sts"

$dbHost = aws rds describe-db-instances --db-instance-identifier courtvision-db `
    --query "DBInstances[0].Endpoint.Address" --output text; Assert-Ok "rds"
$dbSecretArn = aws secretsmanager describe-secret --secret-id courtvision/db-app `
    --query ARN --output text; Assert-Ok "secret"
$apiKeySecretArn = aws secretsmanager describe-secret --secret-id courtvision/balldontlie `
    --query ARN --output text; Assert-Ok "balldontlie secret"
$albDns = aws elbv2 describe-load-balancers --names courtvision `
    --query "LoadBalancers[0].DNSName" --output text; Assert-Ok "load balancer"

# The site's address: the domain once its DNS record exists (Phase 4 T6),
# the load balancer before that, so the web server's /api proxy always works.
$siteUrl = "http://$albDns"
try {
    [Net.Dns]::GetHostAddresses($Domain) | Out-Null
    $siteUrl = "https://$Domain"
} catch {
    Write-Host "$Domain doesn't resolve yet; the web server uses $siteUrl"
}

$vpc = aws ec2 describe-vpcs --filters Name=is-default,Values=true `
    --query "Vpcs[0].VpcId" --output text; Assert-Ok "vpc"
# Three zones are plenty; Fargate isn't available in every us-east-1 zone
$zones = "Name=availability-zone,Values=us-east-1a,us-east-1b,us-east-1c"
$subnets = (aws ec2 describe-subnets `
    --filters "Name=vpc-id,Values=$vpc" $zones `
    --query "Subnets[].SubnetId" --output text) -split "\s+"; Assert-Ok "subnets"

function Get-GroupId([string]$name) {
    $id = aws ec2 describe-security-groups `
        --filters "Name=group-name,Values=$name" "Name=vpc-id,Values=$vpc" `
        --query "SecurityGroups[0].GroupId" --output text
    Assert-Ok "security group $name"
    return $id
}
function Get-TargetGroupArn([string]$name) {
    $arn = aws elbv2 describe-target-groups --names $name `
        --query "TargetGroups[0].TargetGroupArn" --output text
    Assert-Ok "target group $name"
    return $arn
}

# Every {{NAME}} in the task definition templates, and its value
$values = @{
    ACCOUNT = $account; REGION = $Region; TAG = $Tag; DB_HOST = $dbHost
    DB_NAME = $DbName; DB_SECRET_ARN = $dbSecretArn; ALB_DNS = $albDns
    API_KEY_SECRET_ARN = $apiKeySecretArn; DOMAIN = $Domain; SITE_URL = $siteUrl
}

function Register-Task([string]$template, [string]$name) {
    $json = Get-Content "$PSScriptRoot\$template" -Raw
    foreach ($key in $values.Keys) {
        $json = $json.Replace("{{$key}}", $values[$key])
    }
    # No passwords in here (only the secrets' ARNs), so a temporary file is fine.
    # WriteAllText writes UTF-8 without a BOM, which the AWS CLI needs.
    # GetTempPath() also works on GitHub's Linux runners ($env:TEMP is Windows only)
    $file = Join-Path ([IO.Path]::GetTempPath()) "$name-task.json"
    [IO.File]::WriteAllText($file, $json)
    $arn = aws ecs register-task-definition --cli-input-json "file://$file" `
        --query "taskDefinition.taskDefinitionArn" --output text
    Assert-Ok "register $name"
    Remove-Item $file
    return $arn
}

$services = @(
    @{ Name = "courtvision-api"; Template = "task-stats-api.json"; Container = "stats-api";
       Port = 8080; Group = "courtvision-api"; Grace = 180 },
    @{ Name = "courtvision-web"; Template = "task-web.json"; Container = "web";
       Port = 4000; Group = "courtvision-web"; Grace = 60 }
)
# If the new tasks keep failing their health checks, ECS stops trying and rolls back
$rollback = "deploymentCircuitBreaker={enable=true,rollback=true}"
$registered = @{}

foreach ($svc in $services) {
    # ── Fill in the template and register a new task definition revision ──
    $taskDef = Register-Task $svc.Template $svc.Name
    $registered[$svc.Name] = $taskDef

    # ── Create the service the first time, update it after that ──
    $status = aws ecs describe-services --cluster courtvision --services $svc.Name `
        --query "services[0].status" --output text
    if ($status -eq "ACTIVE") {
        aws ecs update-service --cluster courtvision --service $svc.Name `
            --task-definition $taskDef --desired-count 1 `
            --deployment-configuration $rollback | Out-Null
        Assert-Ok "update $($svc.Name)"
        Write-Host "Updated $($svc.Name) to $Tag"
    } else {
        $sg = Get-GroupId $svc.Group
        $tg = Get-TargetGroupArn $svc.Name
        $balancer = "targetGroupArn=$tg,containerName=$($svc.Container)," +
            "containerPort=$($svc.Port)"
        $network = "awsvpcConfiguration={subnets=[$($subnets -join ',')]," +
            "securityGroups=[$sg],assignPublicIp=ENABLED}"
        aws ecs create-service --cluster courtvision --service-name $svc.Name `
            --task-definition $taskDef --desired-count 1 --launch-type FARGATE `
            --network-configuration $network `
            --load-balancers $balancer `
            --deployment-configuration $rollback `
            --health-check-grace-period-seconds $svc.Grace | Out-Null
        Assert-Ok "create $($svc.Name)"
        Write-Host "Created $($svc.Name) with $Tag"
    }
}

# ── The ingestion job: a task definition but no service; the schedule starts it ──
$ingestDef = Register-Task "task-ingest.json" "courtvision-ingest"
Write-Host "Registered $ingestDef"
$scheduled = aws scheduler list-schedules --name-prefix courtvision-ingest `
    --query "length(Schedules)" --output text; Assert-Ok "list schedules"
if ($scheduled -ne "0") {
    & "$PSScriptRoot\schedule.ps1" -Region $Region
}

# ── Wait for both rollouts, checking every 15 seconds for up to 20 minutes ──
# (AWS's own waiter gives up after 10 minutes.) The newest deployment is PRIMARY.
$query = "services[].{name:serviceName," +
    "taskDef:deployments[?status=='PRIMARY']|[0].taskDefinition," +
    "state:deployments[?status=='PRIMARY']|[0].rolloutState," +
    "reason:deployments[?status=='PRIMARY']|[0].rolloutStateReason}"
$deadline = (Get-Date).AddMinutes(20)
Write-Host "Waiting for both services to finish rolling out..."
while ($true) {
    $rows = aws ecs describe-services --cluster courtvision `
        --services courtvision-api courtvision-web `
        --query $query --output json | ConvertFrom-Json
    Assert-Ok "describe-services"
    foreach ($row in $rows) {
        # A rollback starts a new PRIMARY deployment with the old task definition
        if ($row.taskDef -ne $registered[$row.name]) {
            throw "$($row.name) rolled back: the new tasks failed their health checks"
        }
        if ($row.state -eq "FAILED") { throw "$($row.name) failed: $($row.reason)" }
    }
    $waiting = @($rows | Where-Object { $_.state -ne "COMPLETED" })
    if ($waiting.Count -eq 0) { break }
    if ((Get-Date) -gt $deadline) {
        throw "Still rolling out after 20 minutes: $($waiting.name -join ', ')"
    }
    $names = $waiting.name -join ", "
    Write-Host "  $(Get-Date -Format HH:mm:ss) still rolling out: $names"
    Start-Sleep -Seconds 15
}
Write-Host "CourtVision $Tag is live at $siteUrl"
