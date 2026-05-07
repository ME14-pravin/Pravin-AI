#!/usr/bin/env pwsh
param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$GitArgs = @()
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Invoke-GitOrExit {
    param(
        [string[]]$ArgsToRun,
        [string]$StepName
    )

    Write-Host "==> $StepName"
    & git @ArgsToRun
    $code = $LASTEXITCODE
    if ($code -ne 0) {
        Write-Error "Git step failed: $StepName (exit code $code)"
        exit $code
    }
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "git is not installed or not available on PATH."
    exit 127
}

if (-not $GitArgs -or $GitArgs.Count -eq 0) {
    Write-Host "Usage: .\scripts\git-custom.ps1 <git-args>"
    Write-Host "Example: .\scripts\git-custom.ps1 status"
    exit 1
}

if ($GitArgs.Count -gt 0) {
    $primaryCommand = $GitArgs[0].ToLowerInvariant()

    if ($primaryCommand -eq "commit") {
        # Required policy: check status before allowing commit.
        Invoke-GitOrExit -ArgsToRun @("status") -StepName "Checking git status before commit"
    }

    if ($primaryCommand -eq "push") {
        # Required policy: for every push, pull working branch and main first.
        $currentBranch = (& git rev-parse --abbrev-ref HEAD).Trim()
        if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($currentBranch)) {
            Write-Error "Unable to determine current branch before push."
            exit 1
        }

        Invoke-GitOrExit -ArgsToRun @("status") -StepName "Checking git status before push"
        Invoke-GitOrExit -ArgsToRun @("pull", "origin", $currentBranch) -StepName "Pulling current branch: $currentBranch"
        Invoke-GitOrExit -ArgsToRun @("pull", "origin", "main") -StepName "Pulling main branch"
    }
}

& git @GitArgs
$exitCode = $LASTEXITCODE
exit $exitCode
