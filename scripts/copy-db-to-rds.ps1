param(
[string]$Region = "us-east-1",
[string]$DbInstance = "courtvision-db",
[string]$AppSecret = "courtvision/db-app"
)
$ErrorActionPreference = "Stop"
function Assert-Ok([string]$step) {
if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

function Get-Secret([string]$id) {
$json = aws secretsmanager get-secret-value --region $Region --secret-id $id --query SecretString --output text
Assert-Ok "get-secret-value $id"
return $json | ConvertFrom-Json
}

$rdsHost = aws rds describe-db-instances --region $Region --db-instance-identifier $DbInstance `
--query "DBInstances[0].Endpoint.Address" --output text
Assert-Ok "describe-db-instances"
$adminSecret = aws rds describe-db-instances --region $Region --db-instance-identifier $DbInstance `
--query "DBInstances[0].MasterUserSecret.SecretArn" --output text
Assert-Ok "describe-db-instances"
$admin = Get-Secret $adminSecret
$app = Get-Secret $AppSecret

$env:RDS_HOST = $rdsHost
$env:ADMIN_PWD = $admin.password
$env:APP_USER = $app.username
$env:APP_PWD = $app.password
try {
docker cp infra/db/setup-rds.sh courtvision-mysql:/tmp/setup-rds.sh
Assert-Ok "docker cp"

docker exec -e RDS_HOST -e ADMIN_PWD -e APP_USER -e APP_PWD courtvision-mysql `
sh -c 'tr -d ''\r'' < /tmp/setup-rds.sh | sh'
Assert-Ok "setup-rds.sh"
}
finally {
Remove-Item Env:RDS_HOST, Env:ADMIN_PWD, Env:APP_USER, Env:APP_PWD -ErrorAction SilentlyContinue
}
Write-Host "Done: $DbInstance has your data and the app user $($app.username)."