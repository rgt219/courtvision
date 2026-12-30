# Runs the ingestion task once, now, waits for it to finish and shows how it went.
#   .\infra\aws\run-ingest.ps1               # the last 3 days, like the daily schedule
#   .\infra\aws\run-ingest.ps1 -DaysBack 0   # the whole season (a few minutes)
#   .\infra\aws\run-ingest.ps1 -FromSeason 1979 -ToSeason 2024 -RequestsPerMinute 500
#                                            # past seasons, newest first (about an hour)
#   .\infra\aws\run-ingest.ps1 -Steps check  # only the nightly season check, no import
#   .\infra\aws\run-ingest.ps1 -DaysBack 0 -Steps details
#                                            # plays, shots and win probability for every
#                                            # finished game of this season not loaded yet
#   .\infra\aws\run-ingest.ps1 -DaysBack 0 -Steps teamstats
#                                            # each team's paint, fast-break, off-turnover
#                                            # and second-chance points, the same way
param(
    [int]$DaysBack = 3,
    [int]$FromSeason = 0,
    [int]$ToSeason = 0,
    # 0 keeps the task definition's setting (300)
    [int]$RequestsPerMinute = 0,
    # Which steps to run, comma-separated (teams,players,games,stats,details,
    # teamstats,check); empty runs them all
    [string]$Steps = "",
    [int]$TimeoutHours = 1,
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

$vpc = aws ec2 describe-vpcs --filters Name=is-default,Values=true `
    --query "Vpcs[0].VpcId" --output text; Assert-Ok "vpc"
$zones = "Name=availability-zone,Values=us-east-1a,us-east-1b,us-east-1c"
$subnets = (aws ec2 describe-subnets --filters "Name=vpc-id,Values=$vpc" $zones `
    --query "Subnets[].SubnetId" --output text) -split "\s+"; Assert-Ok "subnets"
$sg = aws ec2 describe-security-groups `
    --filters "Name=group-name,Values=courtvision-api" "Name=vpc-id,Values=$vpc" `
    --query "SecurityGroups[0].GroupId" --output text; Assert-Ok "security group"

# Same task definition as the schedule; only these settings change, for this one run
$settings = @(@{ name = "COURTVISION_INGESTION_DAYS_BACK"; value = "$DaysBack" })
if ($FromSeason -gt 0) {
    $settings += @{ name = "COURTVISION_INGESTION_FROM_SEASON"; value = "$FromSeason" }
    $settings += @{ name = "COURTVISION_INGESTION_TO_SEASON"; value = "$ToSeason" }
}
if ($RequestsPerMinute -gt 0) {
    $settings += @{ name = "BALLDONTLIE_REQUESTS_PER_MINUTE"; value = "$RequestsPerMinute" }
}
if ($Steps) {
    $settings += @{ name = "COURTVISION_INGESTION_STEPS"; value = $Steps }
}
$overrides = @{
    containerOverrides = @(@{ name = "ingest"; environment = $settings })
}
# GetTempPath() works on any system ($env:TEMP is Windows only)
$file = Join-Path ([IO.Path]::GetTempPath()) "courtvision-ingest-overrides.json"
[IO.File]::WriteAllText($file, ($overrides | ConvertTo-Json -Depth 6))
$network = "awsvpcConfiguration={subnets=[$($subnets -join ',')]," +
    "securityGroups=[$sg],assignPublicIp=ENABLED}"
$task = aws ecs run-task --cluster courtvision --task-definition courtvision-ingest `
    --launch-type FARGATE --network-configuration $network `
    --overrides "file://$file" --query "tasks[0].taskArn" --output text
Assert-Ok "run-task"
Remove-Item $file
$id = $task.Split("/")[-1]
$what = "days back: $DaysBack"
if ($FromSeason -gt 0) { $what = "seasons $FromSeason to $ToSeason" }
if ($Steps) { $what += ", steps: $Steps" }
Write-Host "Started task $id ($what). Waiting for it to stop..."

# Check every 15 seconds until the task stops, for up to -TimeoutHours.
# (Not "aws ecs wait": it gives up after 10 minutes with an error.)
$deadline = (Get-Date).AddHours($TimeoutHours)
do {
    Start-Sleep -Seconds 15
    Write-Host "." -NoNewline
    $status = aws ecs describe-tasks --cluster courtvision --tasks $task `
        --query "tasks[0].lastStatus" --output text; Assert-Ok "describe-tasks"
} while ($status -ne "STOPPED" -and (Get-Date) -lt $deadline)
Write-Host ""
if ($status -ne "STOPPED") {
    throw "Still $status after $TimeoutHours h. It keeps running; follow it with:" +
        " aws logs tail /ecs/courtvision --follow"
}

$result = aws ecs describe-tasks --cluster courtvision --tasks $task `
    --query "tasks[0].{code:containers[0].exitCode,reason:stoppedReason}" | ConvertFrom-Json
Write-Host "Exit code: $($result.code) ($($result.reason))"
Write-Host "Last log lines:"
aws logs tail /ecs/courtvision --log-stream-names "ingest/ingest/$id" `
    --since "$($TimeoutHours + 1)h" |
    Select-Object -Last 8

# A backfill also gets a table: one row per season, from the job's own log lines
if ($FromSeason -gt 0) {
    $messages = aws logs filter-log-events --log-group-name /ecs/courtvision `
        --log-stream-names "ingest/ingest/$id" --filter-pattern finished `
        --query "events[].message" --output json | ConvertFrom-Json
    Assert-Ok "filter-log-events"
    $rows = @{}
    foreach ($message in $messages) {
        if ($message -match 'finished: (\d+) (games|lines) for season (\d+)') {
            $season = [int]$Matches[3]
            if (-not $rows.ContainsKey($season)) {
                $rows[$season] = [pscustomobject]@{ Season = $season; Games = 0; Lines = 0 }
            }
            $column = if ($Matches[2] -eq "games") { "Games" } else { "Lines" }
            $rows[$season].$column = [int]$Matches[1]
        }
    }
    $rows.Values | Sort-Object Season | Format-Table -AutoSize
    $skips = aws logs filter-log-events --log-group-name /ecs/courtvision `
        --log-stream-names "ingest/ingest/$id" --filter-pattern Skipped `
        --query "length(events)" --output text
    Write-Host "Pages with skipped lines (unknown player, game or team): $skips"
}
