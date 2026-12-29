# Stops what bills by the hour: both services (to 0 tasks) and the database, and turns off
# the daily ingestion (it would fail with the database stopped).
# The load balancer keeps running (about 55 cents a day); Phase 4 T8 adds a full teardown.
# It also mutes the alarms (alerts.ps1): a stopped site is meant to look down.
param([string]$Region = "us-east-1")
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

foreach ($svc in "courtvision-api", "courtvision-web") {
    aws ecs update-service --cluster courtvision --service $svc --desired-count 0 | Out-Null
    Assert-Ok "scale $svc to 0"
}
& "$PSScriptRoot\schedule.ps1" -State DISABLED -Region $Region
aws rds stop-db-instance --db-instance-identifier courtvision-db | Out-Null
Assert-Ok "stop database"
$alarms = aws cloudwatch describe-alarms --alarm-name-prefix courtvision- `
    --query "MetricAlarms[].AlarmName" --output text; Assert-Ok "list alarms"
if ($alarms) {
    aws cloudwatch disable-alarm-actions --alarm-names ($alarms -split "\s+")
    Assert-Ok "mute alarms"
}
Write-Host "Paused: no tasks running, database stopping. Resume with .\infra\aws\resume.ps1"
