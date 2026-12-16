# Creates the CloudFront distribution in front of the load balancer, once.
# CloudFront serves https://courtvision.live and www with your certificate, redirects plain
# HTTP to HTTPS, caches the app's .js and .css files at the edge, and passes everything
# else (pages and /api) straight to the load balancer, uncached.
#   .\infra\aws\cdn.ps1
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

# ── Already there? Then just show it ──
$existing = aws cloudfront list-distributions `
    --query "DistributionList.Items[?Aliases.Items[0]=='$Domain'].[Id,DomainName]" `
    --output text; Assert-Ok "list distributions"
if ($existing -and $existing -ne "None") {
    Write-Host "A distribution for $Domain already exists: $existing"
    return
}

# ── Look up everything by name ──
$albDns = aws elbv2 describe-load-balancers --names courtvision `
    --query "LoadBalancers[0].DNSName" --output text; Assert-Ok "load balancer"
# The certificate must be issued (validated) and in us-east-1, where CloudFront looks
$certArn = aws acm list-certificates --certificate-statuses ISSUED `
    --query "CertificateSummaryList[?DomainName=='$Domain'].CertificateArn | [0]" `
    --output text; Assert-Ok "certificate"
if (-not $certArn -or $certArn -eq "None") {
    throw "No issued certificate for $Domain yet. Finish Pass 1 first."
}

# AWS's ready-made (managed) policies. Their IDs are the same in every account.
# CachingDisabled: pages and /api, always fresh
$noCache = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
# CachingOptimized: the app's .js and .css files (their names change on every build)
$cacheFiles = "658327ea-f89d-4fab-a63d-7e88639e58f6"
# AllViewerAndCloudFrontHeaders-2022-06: send every header, CloudFront's own included
$forwardAll = "33f36d7e-f396-46d9-90e0-52428a34d9dc"
# SecurityHeadersPolicy: HSTS, nosniff, frame and referrer headers on every response
$securityHeaders = "67f7725c-6f97-4210-82d7-5512b31e9d03"

# One behavior: which paths, how long to cache, what to send to the load balancer
function New-Behavior([string]$cachePolicy) {
    return @{
        TargetOriginId = "alb"
        ViewerProtocolPolicy = "redirect-to-https"
        AllowedMethods = @{
            Quantity = 7
            Items = @("GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE")
            CachedMethods = @{ Quantity = 2; Items = @("GET", "HEAD") }
        }
        Compress = $true
        CachePolicyId = $cachePolicy
        # Every header, including Host and CloudFront-Forwarded-Proto
        OriginRequestPolicyId = $forwardAll
        ResponseHeadersPolicyId = $securityHeaders
    }
}
$jsFiles = New-Behavior $cacheFiles
$jsFiles.PathPattern = "*.js"
$cssFiles = New-Behavior $cacheFiles
$cssFiles.PathPattern = "*.css"

$config = @{
    CallerReference = "courtvision-$(Get-Date -Format yyyyMMddHHmmss)"
    Comment = "CourtVision: $Domain"
    Enabled = $true
    Aliases = @{ Quantity = 2; Items = @($Domain, "www.$Domain") }
    # North America and Europe edge locations only: the cheapest price class
    PriceClass = "PriceClass_100"
    HttpVersion = "http2and3"
    IsIPV6Enabled = $true
    Origins = @{
        Quantity = 1
        Items = @(@{
            Id = "alb"
            DomainName = $albDns
            CustomOriginConfig = @{
                HTTPPort = 80
                HTTPSPort = 443
                # The load balancer only listens on port 80 (see Design decisions)
                OriginProtocolPolicy = "http-only"
                OriginSslProtocols = @{ Quantity = 1; Items = @("TLSv1.2") }
                OriginReadTimeout = 30
                OriginKeepaliveTimeout = 5
            }
        })
    }
    DefaultCacheBehavior = New-Behavior $noCache
    CacheBehaviors = @{ Quantity = 2; Items = @($jsFiles, $cssFiles) }
    ViewerCertificate = @{
        ACMCertificateArn = $certArn
        SSLSupportMethod = "sni-only"
        MinimumProtocolVersion = "TLSv1.2_2021"
    }
}
$file = Join-Path $env:TEMP "courtvision-cdn.json"
[IO.File]::WriteAllText($file, ($config | ConvertTo-Json -Depth 8))
$created = aws cloudfront create-distribution --distribution-config "file://$file" `
    --query "Distribution.[Id,DomainName]" --output text; Assert-Ok "create distribution"
Remove-Item $file
$id, $cloudFrontDns = $created -split "\s+"
Write-Host "Created distribution $id ($cloudFrontDns)."
Write-Host "Deploying to the edge (5 to 15 minutes)..."

# Check every 30 seconds until it's deployed, for up to 30 minutes
$deadline = (Get-Date).AddMinutes(30)
do {
    Start-Sleep -Seconds 30
    Write-Host "." -NoNewline
    $status = aws cloudfront get-distribution --id $id `
        --query "Distribution.Status" --output text; Assert-Ok "get distribution"
} while ($status -ne "Deployed" -and (Get-Date) -lt $deadline)
Write-Host ""
Write-Host "Status: $status"
Write-Host "Point $Domain and www.$Domain at: $cloudFrontDns"
