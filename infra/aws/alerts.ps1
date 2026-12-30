# Sets up CourtVision's alerts, all sent by email through one SNS topic, courtvision-alerts:
#   - the ingest job failed (an EventBridge rule on ECS task state changes)
#   - the ingest job hasn't reported a run in 26 hours (an alarm on its own metric)
#   - the API or the web server has no healthy task, or keeps answering with errors
#   - the database is short of disk, or busy for a long time
#   - the nightly season check found seasons whose pages fail (T8e)
# plus a monthly cost budget that emails you directly (AWS Budgets, not the topic).
# Safe to run again: everything is created or updated by name.
# After the first run, open the email from AWS and click "Confirm subscription".
#   .\infra\aws\alerts.ps1 -Email you@example.com
#   .\infra\aws\alerts.ps1 -Email you@example.com -MonthlyBudget 40
#   .\infra\aws\alerts.ps1 -LoadBalancerOnly   # after a new load balancer (rebuild.ps1)
param(
    [string]$Email,
    # Only the three alarms that name the load balancer, pointed at the current one;
    # the topic, the rule, the other alarms and the budget are left as they are
    [switch]$LoadBalancerOnly,
    # A monthly budget in US dollars, before credits: an email at 80% and when the month's
    # forecast goes over it. Set it a little above what a normal month costs you.
    [int]$MonthlyBudget = 30,
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
$env:AWS_DEFAULT_REGION = $Region

function Assert-Ok([string]$step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed (exit code $LASTEXITCODE)" }
}
# The AWS CLI reads JSON best from a file (UTF-8 without a BOM); this writes one
function Write-JsonFile([string]$name, [string]$json) {
    $file = Join-Path ([IO.Path]::GetTempPath()) "courtvision-$name.json"
    [IO.File]::WriteAllText($file, $json)
    return $file
}

if (-not $LoadBalancerOnly -and -not $Email) {
    throw "Give -Email (where alerts go), or -LoadBalancerOnly"
}
$account = aws sts get-caller-identity --query Account --output text; Assert-Ok "sts"

# ── 1. The topic, and your email on it ──
# create-topic returns the existing topic's ARN when it's already there
$topic = aws sns create-topic --name courtvision-alerts `
    --query TopicArn --output text; Assert-Ok "create topic"
if (-not $LoadBalancerOnly) {
    $emails = aws sns list-subscriptions-by-topic --topic-arn $topic `
        --query "Subscriptions[?Protocol=='email'].Endpoint" --output text
    Assert-Ok "list subscriptions"
    if (($emails -split "\s+") -notcontains $Email) {
        aws sns subscribe --topic-arn $topic --protocol email `
            --notification-endpoint $Email | Out-Null
        Assert-Ok "subscribe"
        Write-Host "Check $Email for AWS's message and click 'Confirm subscription'"
    }

    # ── 2. The rule: an ingest task ended with an error, or didn't start ──
    $pattern = Get-Content "$PSScriptRoot\ingest-failed-pattern.json" -Raw
    $pattern = $pattern.Replace("{{ACCOUNT}}", $account).Replace("{{REGION}}", $Region)
    $patternFile = Write-JsonFile "ingest-failed-pattern" $pattern
    $rule = aws events put-rule --name courtvision-ingest-failed `
        --event-pattern "file://$patternFile" `
        --description "CourtVision's ingest task stopped with an error" `
        --query RuleArn --output text; Assert-Ok "put-rule"
    Remove-Item $patternFile

    # ── 3. Who may publish to the topic: you, this rule, CourtVision's alarms ──
    $alarmArns = "arn:aws:cloudwatch:${Region}:${account}:alarm:courtvision-*"
    $policy = @{
        Version = "2012-10-17"
        Statement = @(
            @{
                Sid = "Owner"; Effect = "Allow"
                Principal = @{ AWS = "arn:aws:iam::${account}:root" }
                Action = @("SNS:Publish", "SNS:Subscribe", "SNS:GetTopicAttributes",
                    "SNS:SetTopicAttributes", "SNS:ListSubscriptionsByTopic")
                Resource = $topic
            },
            @{
                Sid = "IngestFailedRule"; Effect = "Allow"
                Principal = @{ Service = "events.amazonaws.com" }
                Action = "sns:Publish"; Resource = $topic
                Condition = @{ ArnEquals = @{ "aws:SourceArn" = $rule } }
            },
            @{
                Sid = "CourtVisionAlarms"; Effect = "Allow"
                Principal = @{ Service = "cloudwatch.amazonaws.com" }
                Action = "sns:Publish"; Resource = $topic
                Condition = @{ ArnLike = @{ "aws:SourceArn" = $alarmArns } }
            }
        )
    }
    $policyFile = Write-JsonFile "alerts-policy" ($policy | ConvertTo-Json -Depth 8)
    aws sns set-topic-attributes --topic-arn $topic --attribute-name Policy `
        --attribute-value "file://$policyFile"; Assert-Ok "topic policy"
    Remove-Item $policyFile

    # The rule sends the topic a readable sentence instead of the raw event
    $template = '"CourtVision ingest failed. Exit code: <code>. Reason: <reason>. ' +
        'Logs: aws logs tail /ecs/courtvision --log-stream-name-prefix ingest --since 3h"'
    $targets = @(@{
        Id = "email"; Arn = $topic
        InputTransformer = @{
            InputPathsMap = @{
                code = '$.detail.containers[0].exitCode'
                reason = '$.detail.stoppedReason'
            }
            InputTemplate = $template
        }
    })
    # -InputObject keeps a one-item list a JSON array (piping it would unwrap it)
    $targetsJson = ConvertTo-Json -InputObject $targets -Depth 6
    $targetsFile = Write-JsonFile "ingest-failed-targets" $targetsJson
    aws events put-targets --rule courtvision-ingest-failed `
        --targets "file://$targetsFile" | Out-Null; Assert-Ok "put-targets"
    Remove-Item $targetsFile
}

# ── 4. The alarms ──
# The load balancer's metrics name it and its target groups by the end of their ARNs
$lbArn = aws elbv2 describe-load-balancers --names courtvision `
    --query "LoadBalancers[0].LoadBalancerArn" --output text; Assert-Ok "load balancer"
$lb = $lbArn.Substring($lbArn.IndexOf("loadbalancer/") + "loadbalancer/".Length)
function Get-TargetGroup([string]$name) {
    $arn = aws elbv2 describe-target-groups --names $name `
        --query "TargetGroups[0].TargetGroupArn" --output text
    Assert-Ok "target group $name"
    return $arn.Substring($arn.IndexOf("targetgroup/"))
}

function Set-Alarm([hashtable]$alarm) {
    $alarm.AlarmActions = @($topic)
    $alarm.OKActions = @($topic)
    $file = Write-JsonFile "alarm" ($alarm | ConvertTo-Json -Depth 6)
    aws cloudwatch put-metric-alarm --cli-input-json "file://$file"
    Assert-Ok "alarm $($alarm.AlarmName)"
    Remove-Item $file
    Write-Host "  $($alarm.AlarmName)"
}

Write-Host "Alarms:"
if (-not $LoadBalancerOnly) {
    # No run for 26 hours in a row: the job runs daily at 6:30, so a day plus a margin.
    # Missing data counts as breaching: "no data" is exactly what a missed run looks like
    Set-Alarm @{
        AlarmName = "courtvision-ingest-missed"
        AlarmDescription = "The daily ingest job hasn't finished a run in 26 hours"
        Namespace = "CourtVision"; MetricName = "Runs"
        Dimensions = @(@{ Name = "Job"; Value = "ingest" })
        Statistic = "Sum"; Period = 3600
        EvaluationPeriods = 26; DatapointsToAlarm = 26
        Threshold = 1; ComparisonOperator = "LessThanThreshold"
        TreatMissingData = "breaching"
    }
    # The nightly season check (T8e) found seasons whose leaders pages fail. Its email
    # lists them; this alarm still fires if that email couldn't be sent. No data is fine:
    # the check only reports once a day, and a missed run is courtvision-ingest-missed's job
    Set-Alarm @{
        AlarmName = "courtvision-season-check"
        AlarmDescription = "The nightly check found seasons whose leaders pages fail"
        Namespace = "CourtVision"; MetricName = "FailedSeasons"
        Dimensions = @(@{ Name = "Job"; Value = "ingest" })
        Statistic = "Maximum"; Period = 3600
        EvaluationPeriods = 1; DatapointsToAlarm = 1
        Threshold = 1; ComparisonOperator = "GreaterThanOrEqualToThreshold"
        TreatMissingData = "notBreaching"
    }
}
foreach ($service in "api", "web") {
    # The load balancer counts healthy tasks every minute, whether or not anyone visits
    Set-Alarm @{
        AlarmName = "courtvision-$service-down"
        AlarmDescription = "No healthy courtvision-$service task for 10 minutes"
        Namespace = "AWS/ApplicationELB"; MetricName = "HealthyHostCount"
        Dimensions = @(
            @{ Name = "TargetGroup"; Value = (Get-TargetGroup "courtvision-$service") },
            @{ Name = "LoadBalancer"; Value = $lb }
        )
        Statistic = "Maximum"; Period = 300
        EvaluationPeriods = 2; DatapointsToAlarm = 2
        Threshold = 1; ComparisonOperator = "LessThanThreshold"
        TreatMissingData = "breaching"
    }
}
# 5xx answers from the tasks themselves (not the load balancer's own errors)
Set-Alarm @{
    AlarmName = "courtvision-errors"
    AlarmDescription = "20 or more 5xx answers in 5 minutes, two 5-minute periods running"
    Namespace = "AWS/ApplicationELB"; MetricName = "HTTPCode_Target_5XX_Count"
    Dimensions = @(@{ Name = "LoadBalancer"; Value = $lb })
    Statistic = "Sum"; Period = 300
    EvaluationPeriods = 2; DatapointsToAlarm = 2
    Threshold = 20; ComparisonOperator = "GreaterThanOrEqualToThreshold"
    TreatMissingData = "notBreaching"
}
if ($LoadBalancerOnly) {
    Write-Host "Load balancer alarms point at $lb"
    return
}
$db = @(@{ Name = "DBInstanceIdentifier"; Value = "courtvision-db" })
Set-Alarm @{
    AlarmName = "courtvision-db-disk"
    AlarmDescription = "The database has less than 2 GB of disk left"
    Namespace = "AWS/RDS"; MetricName = "FreeStorageSpace"; Dimensions = $db
    Statistic = "Minimum"; Period = 900
    EvaluationPeriods = 1; DatapointsToAlarm = 1
    Threshold = 2GB; ComparisonOperator = "LessThanThreshold"
    TreatMissingData = "missing"
}
Set-Alarm @{
    AlarmName = "courtvision-db-busy"
    AlarmDescription = "The database's CPU has been above 80% for 15 minutes"
    Namespace = "AWS/RDS"; MetricName = "CPUUtilization"; Dimensions = $db
    Statistic = "Average"; Period = 300
    EvaluationPeriods = 3; DatapointsToAlarm = 3
    Threshold = 80; ComparisonOperator = "GreaterThanThreshold"
    TreatMissingData = "missing"
}

# ── 5. The budget: AWS Budgets emails you itself, so it doesn't need the topic ──
# Credits count as negative cost by default, which would hide what the month really costs
$budget = @{
    BudgetName = "courtvision-monthly"; BudgetType = "COST"; TimeUnit = "MONTHLY"
    BudgetLimit = @{ Amount = "$MonthlyBudget"; Unit = "USD" }
    CostTypes = @{ IncludeCredit = $false; IncludeRefund = $false }
}
$budgetFile = Write-JsonFile "budget" ($budget | ConvertTo-Json -Depth 4)
$existing = aws budgets describe-budgets --account-id $account `
    --query "length(Budgets[?BudgetName=='courtvision-monthly'] || ``[]``)" --output text
Assert-Ok "describe budgets"
if ($existing -eq "0") {
    $to = @(@{ SubscriptionType = "EMAIL"; Address = $Email })
    $notifications = @(
        @{
            Notification = @{ NotificationType = "ACTUAL"
                ComparisonOperator = "GREATER_THAN"; Threshold = 80
                ThresholdType = "PERCENTAGE" }
            Subscribers = $to
        },
        @{
            Notification = @{ NotificationType = "FORECASTED"
                ComparisonOperator = "GREATER_THAN"; Threshold = 100
                ThresholdType = "PERCENTAGE" }
            Subscribers = $to
        }
    )
    $notifyJson = ConvertTo-Json -InputObject $notifications -Depth 6
    $notifyFile = Write-JsonFile "budget-notifications" $notifyJson
    aws budgets create-budget --account-id $account --budget "file://$budgetFile" `
        --notifications-with-subscribers "file://$notifyFile"
    Assert-Ok "create budget"
    Remove-Item $notifyFile
    Write-Host "Budget: $MonthlyBudget USD a month, before credits"
} else {
    # A budget made in the console may be a different kind (an AI cost budget, say),
    # which this file can't update: leave it, and change it in the console instead
    Write-Host "Budget courtvision-monthly already exists; left as it is (edit in Budgets)"
}
Remove-Item $budgetFile
Write-Host "Alerts go to $topic"
