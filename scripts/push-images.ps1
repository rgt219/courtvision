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
# Signed in, pulls of the base images from AWS's public gallery (public.ecr.aws) get a much
# bigger free allowance than anonymous ones, which GitHub's shared runners use up
# ("429 Too Many Requests: Data limit exceeded"). The public gallery always signs in
# through us-east-1, whatever -Region says.
aws ecr-public get-login-password --region us-east-1 |
    docker login --username AWS --password-stdin public.ecr.aws
Assert-Ok "docker login public.ecr.aws"

$images = @(
    @{ Name = "stats-api"; Context = "services/stats-api" },
    @{ Name = "web";       Context = "web" }
)
foreach ($image in $images) {
    $repo = "courtvision/$($image.Name)"
    $ref = "${registry}/${repo}:$tag"
    # Tags are immutable: a re-run of the same commit finds its image already pushed.
    # That image was built from the same code, so keep it instead of failing.
    # (batch-get-image lists a missing tag under failures instead of erroring.)
    $found = aws ecr batch-get-image --repository-name $repo --image-ids imageTag=$tag `
        --query "length(images)" --output text
    Assert-Ok "look up ${repo}:$tag"
    if ($found -ne "0") {
        Write-Host "${repo}:$tag is already in ECR; not building it again"
        continue
    }
    docker build --platform linux/amd64 -t $ref $image.Context; Assert-Ok "docker build $repo"
    docker push $ref;                                             Assert-Ok "docker push $repo"
}
Write-Host "Pushed courtvision/stats-api:$tag and courtvision/web:$tag to $registry"