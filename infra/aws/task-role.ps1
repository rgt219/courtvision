# The role CourtVision's own code runs as inside its ECS tasks: courtvision-task.
# (courtvision-ecs-execution is ECS's role for starting a task: pulling the image and
# reading the secrets. This one is for the app, while it runs.)
# Today it may only publish to the courtvision-alerts topic (task-role-policy.json).
# The guide does this in the IAM console; this does the same in one command.
# Safe to run again: it creates the role once and replaces its policy every time.
#   .\infra\aws\task-role.ps1
param(
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

$account = aws sts get-caller-identity --query Account --output text; Assert-Ok "sts"
$roleName = "courtvision-task"

# ── 1. The role, which only ECS tasks may assume (ecs-trust.json) ──
$count = aws iam list-roles `
    --query "length(Roles[?RoleName=='$roleName'])" --output text; Assert-Ok "list roles"
if ($count -eq "0") {
    aws iam create-role --role-name $roleName `
        --description "CourtVision's code inside its ECS tasks" `
        --assume-role-policy-document "file://$PSScriptRoot\ecs-trust.json" | Out-Null
    Assert-Ok "create role"
    Write-Host "Created $roleName"
} else {
    Write-Host "$roleName already exists"
}

# ── 2. What it may do (task-role-policy.json, with this account and region filled in) ──
$json = (Get-Content "$PSScriptRoot\task-role-policy.json" -Raw).
    Replace("{{ACCOUNT}}", $account).Replace("{{REGION}}", $Region)
# The AWS CLI reads JSON best from a file in UTF-8 without a BOM
$file = Join-Path ([IO.Path]::GetTempPath()) "courtvision-task-policy.json"
[IO.File]::WriteAllText($file, $json)
aws iam put-role-policy --role-name $roleName --policy-name send-alerts `
    --policy-document "file://$file"
Assert-Ok "put policy"
Remove-Item $file
Write-Host "$roleName may publish to courtvision-alerts"
