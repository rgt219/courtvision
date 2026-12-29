# Creates or replaces the CourtVision dashboard in CloudWatch from dashboard.json,
# the same dashboard Phase 4 T8b builds in the console. Safe to run again.
#   .\infra\aws\dashboard.ps1
param([string]$Region = "us-east-1")
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

aws cloudwatch put-dashboard --dashboard-name CourtVision `
    --dashboard-body "file://$PSScriptRoot\dashboard.json" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "put-dashboard failed (exit code $LASTEXITCODE)" }
Write-Host "Dashboard CourtVision is up: CloudWatch, Dashboards, CourtVision"
