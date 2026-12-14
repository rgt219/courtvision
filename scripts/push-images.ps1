# Builds both CourtVision images, tags them with the current commit, and pushes them to Amazon ECR.
# Run from the repo root after `aws login`:  .\scripts\push-images.ps1
param(
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"

# Stop if the last program (aws, git, docker) failed. Works in every PowerShell version.
function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

if (git status --porcelain) {
    throw "Commit or stash your changes first: the image tag has to match a commit."
}

$account = aws sts get-caller-identity --query Account --output text; Assert-Ok "aws sts"
$registry = "$account.dkr.ecr.$Region.amazonaws.com"
$tag = git rev-parse --short HEAD; Assert-Ok "git rev-parse"

aws ecr get-login-password --region $Region | docker login --username AWS --password-stdin $registry
Assert-Ok "docker login"

$images = @(
    @{ Name = "stats-api"; Context = "services/stats-api" },
    @{ Name = "web";       Context = "web" }
)
foreach ($image in $images) {
    $ref = "$registry/courtvision/$($image.Name):$tag"
    docker build --platform linux/amd64 -t $ref $image.Context; Assert-Ok "docker build $($image.Name)"
    docker push $ref;                                             Assert-Ok "docker push $($image.Name)"
}
Write-Host "Pushed courtvision/stats-api:$tag and courtvision/web:$tag to $registry"