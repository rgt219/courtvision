# Sends a mix of requests to the API for a few minutes, so the dashboard has something to show.
# Usage: .\scripts\load.ps1            (API on your PC, port 8080)
#        .\scripts\load.ps1 -Api http://localhost:8090   (API in Docker)
param(
    [string]$Api = 'http://localhost:8080',
    [int]$Seconds = 180
)

$paths = @(
    '/api/v1/home',
    '/api/v1/leaders?stat=PTS&limit=5',
    '/api/v1/leaders?stat=REB&limit=5',
    '/api/v1/leaders?stat=AST&limit=5',
    '/api/v1/leaders?stat=BLK&limit=5',
    '/api/v1/teams',
    '/api/v1/teams/ratings',
    '/api/v1/players?search=jok',
    '/api/v1/players/999999999'   # a 404 on purpose
)

$end = (Get-Date).AddSeconds($Seconds)
$count = 0
while ((Get-Date) -lt $end) {
    $path = $paths | Get-Random
    try {
        Invoke-WebRequest -Uri ($Api + $path) -UseBasicParsing | Out-Null
    } catch {
        # 404s are expected; keep going
    }
    $count++
    Start-Sleep -Milliseconds (Get-Random -Minimum 50 -Maximum 300)
}
Write-Output "Sent $count requests to $Api"
