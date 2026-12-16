# Deploys one commit's images to ECS: registers both task definitions, then creates the two
# services the first time and updates them after that.
# Run from the repo root after `aws login` and .\scripts\push-images.ps1:
#   .\infra\aws\deploy.ps1
param(
    [string]$Tag = (git rev-parse --short HEAD),
    [string]$Region = "us-east-1",
    [string]$DbName = "courtvision"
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
$albDns = aws elbv2 describe-load-balancers --names courtvision `
    --query "LoadBalancers[0].DNSName" --output text; Assert-Ok "load balancer"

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

# Every {{NAME}} in the two task definition templates, and its value
$values = @{
    ACCOUNT = $account; REGION = $Region; TAG = $Tag; DB_HOST = $dbHost
    DB_NAME = $DbName; DB_SECRET_ARN = $dbSecretArn; ALB_DNS = $albDns
}

$services = @(
    @{ Name = "courtvision-api"; Template = "task-stats-api.json"; Container = "stats-api";
       Port = 8080; Group = "courtvision-api"; Grace = 180 },
    @{ Name = "courtvision-web"; Template = "task-web.json"; Container = "web";
       Port = 4000; Group = "courtvision-web"; Grace = 60 }
)

foreach ($svc in $services) {
    # ── Fill in the template and register a new task definition revision ──
    $json = Get-Content "$PSScriptRoot\$($svc.Template)" -Raw
    foreach ($key in $values.Keys) {
        $json = $json.Replace("{{$key}}", $values[$key])
    }
    # No passwords in here (only the secret's ARN), so a temporary file is fine.
    # WriteAllText writes UTF-8 without a BOM, which the AWS CLI needs.
    $file = Join-Path $env:TEMP "$($svc.Name)-task.json"
    [IO.File]::WriteAllText($file, $json)
    $taskDef = aws ecs register-task-definition --cli-input-json "file://$file" `
        --query "taskDefinition.taskDefinitionArn" --output text
    Assert-Ok "register $($svc.Name)"
    Remove-Item $file

    # ── Create the service the first time, update it after that ──
    $status = aws ecs describe-services --cluster courtvision --services $svc.Name `
        --query "services[0].status" --output text
    if ($status -eq "ACTIVE") {
        aws ecs update-service --cluster courtvision --service $svc.Name `
            --task-definition $taskDef --desired-count 1 | Out-Null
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
            --health-check-grace-period-seconds $svc.Grace | Out-Null
        Assert-Ok "create $($svc.Name)"
        Write-Host "Created $($svc.Name) with $Tag"
    }
}

Write-Host "Waiting for both services to settle (up to 10 minutes)..."
aws ecs wait services-stable --cluster courtvision `
    --services courtvision-api courtvision-web
Assert-Ok "services-stable"
Write-Host "CourtVision is live at http://$albDns"
