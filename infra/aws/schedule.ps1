# Creates or updates the daily ingestion schedule: EventBridge Scheduler runs one
# courtvision-ingest task at 6:30 AM New York time, after the last West Coast game is final.
# deploy.ps1 calls this after each deploy, so the schedule always runs the newest revision.
# pause.ps1 calls it with -State DISABLED (the database is stopped then).
#   .\infra\aws\schedule.ps1                    # create, or update and turn on
#   .\infra\aws\schedule.ps1 -State DISABLED    # keep it, but stop it running
param(
    [ValidateSet("ENABLED", "DISABLED")][string]$State = "ENABLED",
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}

$account = aws sts get-caller-identity --query Account --output text; Assert-Ok "sts"
# The newest revision, e.g. ...:task-definition/courtvision-ingest:4
$taskDef = aws ecs describe-task-definition --task-definition courtvision-ingest `
    --query "taskDefinition.taskDefinitionArn" --output text; Assert-Ok "task definition"

$vpc = aws ec2 describe-vpcs --filters Name=is-default,Values=true `
    --query "Vpcs[0].VpcId" --output text; Assert-Ok "vpc"
$zones = "Name=availability-zone,Values=us-east-1a,us-east-1b,us-east-1c"
$subnets = (aws ec2 describe-subnets --filters "Name=vpc-id,Values=$vpc" $zones `
    --query "Subnets[].SubnetId" --output text) -split "\s+"; Assert-Ok "subnets"
# The API's group: it may reach the database, and it may call out to balldontlie
$sg = aws ec2 describe-security-groups `
    --filters "Name=group-name,Values=courtvision-api" "Name=vpc-id,Values=$vpc" `
    --query "SecurityGroups[0].GroupId" --output text; Assert-Ok "security group"

# What to run, and as whom. Scheduler spells awsvpcConfiguration with a small "a".
$target = @{
    Arn = "arn:aws:ecs:${Region}:${account}:cluster/courtvision"
    RoleArn = "arn:aws:iam::${account}:role/courtvision-scheduler"
    EcsParameters = @{
        TaskDefinitionArn = $taskDef
        TaskCount = 1
        LaunchType = "FARGATE"
        NetworkConfiguration = @{
            awsvpcConfiguration = @{
                Subnets = $subnets; SecurityGroups = @($sg); AssignPublicIp = "ENABLED"
            }
        }
    }
    # If the task can't start (say, no Fargate capacity), try twice more within an hour
    RetryPolicy = @{ MaximumRetryAttempts = 2; MaximumEventAgeInSeconds = 3600 }
}
# GetTempPath() works on Windows and on GitHub's Linux runners
$file = Join-Path ([IO.Path]::GetTempPath()) "courtvision-schedule-target.json"
[IO.File]::WriteAllText($file, ($target | ConvertTo-Json -Depth 6))

$exists = aws scheduler list-schedules --name-prefix courtvision-ingest `
    --query "length(Schedules)" --output text; Assert-Ok "list schedules"
$verb = if ($exists -eq "0") { "create-schedule" } else { "update-schedule" }
aws scheduler $verb --name courtvision-ingest `
    --schedule-expression "cron(30 6 * * ? *)" `
    --schedule-expression-timezone "America/New_York" `
    --flexible-time-window Mode=OFF `
    --target "file://$file" `
    --state $State | Out-Null
Assert-Ok $verb
Remove-Item $file
Write-Host "Schedule courtvision-ingest: $State, daily 6:30 AM New York, runs $taskDef"
