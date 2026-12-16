# Stops what bills by the hour: both services (to 0 tasks) and the database.
# The load balancer keeps running (about 55 cents a day); Phase 4 T8 adds a full teardown.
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
aws rds stop-db-instance --db-instance-identifier courtvision-db | Out-Null
Assert-Ok "stop database"
Write-Host "Paused: no tasks running, database stopping. Resume with .\infra\aws\resume.ps1"
