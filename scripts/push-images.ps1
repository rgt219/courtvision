

param(
[string]$Region = "us-east-1"
)

$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true

if (git status --porcelain) {
throw "Commit or stash your changes first: the image tag has to match a commit."
}
$account = aws sts get-caller-identity --query Account --output text
$registry = "$account.dkr.ecr.$Region.amazonaws.com"
$tag = git rev-parse --short HEAD

aws ecr get-login-password --region $Region | docker login --username AWS --password-stdin
$registry
$images = @(
@{ Name = "stats-api"; Context = "services/stats-api" },
@{ Name = "web"; Context = "web" }
)
foreach ($image in $images) {
$ref = "$registry/courtvision/$($image.Name):$tag"
docker build --platform linux/amd64 -t $ref $image.Context
docker push $ref
}
Write-Host "Pushed courtvision/stats-api:$tag and courtvision/web:$tag to $registry"
