# Lets GitHub Actions deploy CourtVision without stored AWS keys. Run it once, as your admin
# user after `aws login`; run it again whenever github-deploy-policy.json changes.
#   1. Trusts GitHub's OpenID Connect provider (token.actions.githubusercontent.com)
#   2. Creates the role courtvision-github-deploy, which only your repo's main may assume
#   3. Gives the role only what push-images.ps1 and deploy.ps1 need
#   .\infra\aws\github-oidc.ps1
# Repositories created after July 15, 2026 get tokens whose subject includes the owner's and
# the repo's numeric ids (repo:rgt219@141282875/courtvision@1472110434:...). With the GitHub
# CLI signed in, the script asks GitHub for the exact prefix; otherwise pass it as -Subject.
param(
    [string]$Repo = "rgt219/courtvision",
    # What follows "repo:" in the token's sub,
    # e.g. rgt219@141282875/courtvision@1472110434
    [string]$Subject = "",
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

$account = aws sts get-caller-identity --query Account --output text; Assert-Ok "sts"
$roleName = "courtvision-github-deploy"

# ── 0. The subject GitHub puts in this repo's tokens ──
if (-not $Subject) {
    if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
        throw "Pass -Subject, or install and sign in to the GitHub CLI (gh auth login)."
    }
    $prefix = gh api "repos/$Repo/actions/oidc/customization/sub" --jq .sub_claim_prefix
    Assert-Ok "gh api"
    $Subject = $prefix -replace '^repo:', ''
}
Write-Host "Tokens from main will say: repo:${Subject}:ref:refs/heads/main"

# ── 1. The identity provider: one per account, shared by every repo ──
$issuer = "token.actions.githubusercontent.com"
$providerArn = "arn:aws:iam::${account}:oidc-provider/$issuer"
$providers = aws iam list-open-id-connect-providers `
    --query "OpenIDConnectProviderList[].Arn" --output text; Assert-Ok "list providers"
if ($providers -match [regex]::Escape($providerArn)) {
    Write-Host "GitHub's identity provider is already trusted"
} else {
    # No thumbprint: IAM checks GitHub's certificate against trusted authorities itself
    aws iam create-open-id-connect-provider --url "https://$issuer" `
        --client-id-list sts.amazonaws.com | Out-Null
    Assert-Ok "create provider"
    Write-Host "Trusted GitHub's identity provider"
}

# Fills in a JSON template from this folder and saves it as a temporary file
function Write-Filled([string]$template) {
    $json = Get-Content "$PSScriptRoot\$template" -Raw
    $json = $json.Replace("{{ACCOUNT}}", $account).Replace("{{REGION}}", $Region)
    $json = $json.Replace("{{REPO}}", $Subject).Replace("{{PROVIDER_ARN}}", $providerArn)
    # No secrets in here, only names. UTF-8 without a BOM, which the AWS CLI needs.
    $file = Join-Path ([IO.Path]::GetTempPath()) "filled-$template"
    [IO.File]::WriteAllText($file, $json)
    return $file
}

# ── 2. The role, and who may assume it (github-trust.json) ──
$trust = Write-Filled "github-trust.json"
$existing = aws iam list-roles `
    --query "Roles[?RoleName=='$roleName'].RoleName" --output text; Assert-Ok "list roles"
if ($existing -eq $roleName) {
    aws iam update-assume-role-policy --role-name $roleName `
        --policy-document "file://$trust"
    Assert-Ok "update trust"
    Write-Host "Updated who may assume $roleName"
} else {
    aws iam create-role --role-name $roleName `
        --description "GitHub Actions deploys CourtVision from $Repo main" `
        --assume-role-policy-document "file://$trust" | Out-Null
    Assert-Ok "create role"
    Write-Host "Created $roleName"
}
Remove-Item $trust

# ── 3. What the role may do (github-deploy-policy.json) ──
$policy = Write-Filled "github-deploy-policy.json"
aws iam put-role-policy --role-name $roleName --policy-name courtvision-deploy `
    --policy-document "file://$policy"
Assert-Ok "put policy"
Remove-Item $policy

$roleArn = aws iam get-role --role-name $roleName --query Role.Arn --output text
Assert-Ok "get role"
Write-Host ""
Write-Host "Add this as the repository variable AWS_ROLE_ARN on GitHub:"
Write-Host "  $roleArn"
