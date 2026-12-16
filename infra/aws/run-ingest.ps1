# Runs the ingestion task once, now, waits for it to finish and shows how it went.
#   .\infra\aws\run-ingest.ps1               # the last 3 days, like the daily schedule
#   .\infra\aws\run-ingest.ps1 -DaysBack 0   # the whole season (a few minutes)
param(
    [int]$DaysBack = 3,
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

$vpc = aws ec2 describe-vpcs --filters Name=is-default,Values=true `
    --query "Vpcs[0].VpcId" --output text; Assert-Ok "vpc"
$zones = "Name=availability-zone,Values=us-east-1a,us-east-1b,us-east-1c"
$subnets = (aws ec2 describe-subnets --filters "Name=vpc-id,Values=$vpc" $zones `
    --query "Subnets[].SubnetId" --output text) -split "\s+"; Assert-Ok "subnets"
$sg = aws ec2 describe-security-groups `
    --filters "Name=group-name,Values=courtvision-api" "Name=vpc-id,Values=$vpc" `
    --query "SecurityGroups[0].GroupId" --output text; Assert-Ok "security group"

# Same task definition as the schedule; only DAYS_BACK is overridden for this one run
$overrides = @{
    containerOverrides = @(@{
        name = "ingest"
        environment = @(@{ name = "COURTVISION_INGESTION_DAYS_BACK"; value = "$DaysBack" })
    })
}
$file = Join-Path $env:TEMP "courtvision-ingest-overrides.json"
[IO.File]::WriteAllText($file, ($overrides | ConvertTo-Json -Depth 6))
$network = "awsvpcConfiguration={subnets=[$($subnets -join ',')]," +
    "securityGroups=[$sg],assignPublicIp=ENABLED}"
$task = aws ecs run-task --cluster courtvision --task-definition courtvision-ingest `
    --launch-type FARGATE --network-configuration $network `
    --overrides "file://$file" --query "tasks[0].taskArn" --output text
Assert-Ok "run-task"
Remove-Item $file
$id = $task.Split("/")[-1]
Write-Host "Started task $id (days back: $DaysBack). Waiting for it to stop..."

# Check every 15 seconds until the task stops, for up to an hour.
# (Not "aws ecs wait": it gives up after 10 minutes with an error.)
$deadline = (Get-Date).AddHours(1)
do {
    Start-Sleep -Seconds 15
    Write-Host "." -NoNewline
    $status = aws ecs describe-tasks --cluster courtvision --tasks $task `
        --query "tasks[0].lastStatus" --output text; Assert-Ok "describe-tasks"
} while ($status -ne "STOPPED" -and (Get-Date) -lt $deadline)
Write-Host ""
if ($status -ne "STOPPED") {
    throw "Still $status after an hour. Check the logs: aws logs tail /ecs/courtvision --follow"
}

$result = aws ecs describe-tasks --cluster courtvision --tasks $task `
    --query "tasks[0].{code:containers[0].exitCode,reason:stoppedReason}" | ConvertFrom-Json
Write-Host "Exit code: $($result.code) ($($result.reason))"
Write-Host "Last log lines:"
aws logs tail /ecs/courtvision --log-stream-names "ingest/ingest/$id" --since 2h |
    Select-Object -Last 8
