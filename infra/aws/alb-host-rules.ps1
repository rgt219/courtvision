# Rewrites the load balancer's port 80 rules so it only serves courtvision.live:
#   www.courtvision.live      → 301 redirect to https://courtvision.live
#   courtvision.live + /api/* → the API
#   courtvision.live          → the web server
#   anything else             → 404 (bots scanning the raw address, other host names)
# Safe to run again: it deletes its own rules and adds them back.
#   .\infra\aws\alb-host-rules.ps1
param(
    [string]$Domain = "courtvision.live",
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

$lb = aws elbv2 describe-load-balancers --names courtvision `
    --query "LoadBalancers[0].LoadBalancerArn" --output text; Assert-Ok "load balancer"
$listener = aws elbv2 describe-listeners --load-balancer-arn $lb `
    --query "Listeners[?Port==``80``].ListenerArn | [0]" --output text; Assert-Ok "listener"
$apiGroup = aws elbv2 describe-target-groups --names courtvision-api `
    --query "TargetGroups[0].TargetGroupArn" --output text; Assert-Ok "api target group"
$webGroup = aws elbv2 describe-target-groups --names courtvision-web `
    --query "TargetGroups[0].TargetGroupArn" --output text; Assert-Ok "web target group"

# Writes a value as JSON to a temporary file and returns "file://…" for the CLI
function To-JsonFile([string]$name, $value) {
    $file = Join-Path $env:TEMP "courtvision-$name.json"
    # -InputObject keeps a one-item array an array
    [IO.File]::WriteAllText($file, (ConvertTo-Json -InputObject $value -Depth 6))
    return "file://$file"
}
# PowerShell unrolls a one-item array returned from a function, so callers wrap the
# result in @( ) to keep it a list: the CLI needs a list of actions.
function Forward-To([string]$groupArn) {
    return @(@{ Type = "forward"; TargetGroupArn = $groupArn })
}
function Host-Is([string]$hostName) {
    return @{ Field = "host-header"; HostHeaderConfig = @{ Values = @($hostName) } }
}

# ── Remove the current rules (all but the default) ──
$old = aws elbv2 describe-rules --listener-arn $listener `
    --query "Rules[?!IsDefault].RuleArn" --output text; Assert-Ok "describe rules"
foreach ($rule in ($old -split "\s+" | Where-Object { $_ })) {
    aws elbv2 delete-rule --rule-arn $rule | Out-Null; Assert-Ok "delete rule"
}

# ── Priority 5: www → https://courtvision.live, same path and query ──
$redirect = @(@{
    Type = "redirect"
    RedirectConfig = @{
        Protocol = "HTTPS"; Port = "443"; Host = $Domain
        Path = "/#{path}"; Query = "#{query}"; StatusCode = "HTTP_301"
    }
})
aws elbv2 create-rule --listener-arn $listener --priority 5 `
    --conditions (To-JsonFile "www-if" @(Host-Is "www.$Domain")) `
    --actions (To-JsonFile "www-then" $redirect) | Out-Null
Assert-Ok "www rule"

# ── Priority 10: the API ──
$apiIf = @(
    (Host-Is $Domain),
    @{ Field = "path-pattern"; PathPatternConfig = @{ Values = @("/api/*") } }
)
aws elbv2 create-rule --listener-arn $listener --priority 10 `
    --conditions (To-JsonFile "api-if" $apiIf) `
    --actions (To-JsonFile "api-then" @(Forward-To $apiGroup)) | Out-Null
Assert-Ok "api rule"

# ── Priority 20: the web server ──
aws elbv2 create-rule --listener-arn $listener --priority 20 `
    --conditions (To-JsonFile "web-if" @(Host-Is $Domain)) `
    --actions (To-JsonFile "web-then" @(Forward-To $webGroup)) | Out-Null
Assert-Ok "web rule"

# ── Default: everything else gets a plain 404 ──
$notFound = @(@{
    Type = "fixed-response"
    FixedResponseConfig = @{
        StatusCode = "404"; ContentType = "text/plain"; MessageBody = "Not found"
    }
})
aws elbv2 modify-listener --listener-arn $listener `
    --default-actions (To-JsonFile "default" $notFound) | Out-Null
Assert-Ok "default action"

Remove-Item (Join-Path $env:TEMP "courtvision-*.json")
Write-Host "Load balancer rules: www → https://$Domain, $Domain → API and web, else 404"
