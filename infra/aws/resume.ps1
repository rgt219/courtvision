# Starts the database, then one task of each service, waits until the site answers,
# turns the daily ingestion back on, and unmutes the alarms (alerts.ps1).
param([string]$Region = "us-east-1")
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

$state = aws rds describe-db-instances --db-instance-identifier courtvision-db `
    --query "DBInstances[0].DBInstanceStatus" --output text; Assert-Ok "database status"
if ($state -eq "stopped") {
    aws rds start-db-instance --db-instance-identifier courtvision-db | Out-Null
    Assert-Ok "start database"
}
Write-Host "Waiting for the database (5 to 15 minutes from stopped)..."
aws rds wait db-instance-available --db-instance-identifier courtvision-db
Assert-Ok "database available"

foreach ($svc in "courtvision-api", "courtvision-web") {
    aws ecs update-service --cluster courtvision --service $svc --desired-count 1 | Out-Null
    Assert-Ok "scale $svc to 1"
}
aws ecs wait services-stable --cluster courtvision `
    --services courtvision-api courtvision-web
Assert-Ok "services-stable"
& "$PSScriptRoot\schedule.ps1" -Region $Region
$alarms = aws cloudwatch describe-alarms --alarm-name-prefix courtvision- `
    --query "MetricAlarms[].AlarmName" --output text; Assert-Ok "list alarms"
if ($alarms) {
    aws cloudwatch enable-alarm-actions --alarm-names ($alarms -split "\s+")
    Assert-Ok "unmute alarms"
}
$albDns = aws elbv2 describe-load-balancers --names courtvision `
    --query "LoadBalancers[0].DNSName" --output text
Write-Host "Resumed: http://$albDns"
