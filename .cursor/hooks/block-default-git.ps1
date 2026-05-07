#!/usr/bin/env pwsh
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Write-Allow {
    $out = @{
        permission = "allow"
    } | ConvertTo-Json -Compress
    [Console]::Out.WriteLine($out)
}

function Write-Deny {
    param(
        [string]$UserMessage,
        [string]$AgentMessage
    )

    $out = @{
        permission    = "deny"
        user_message  = $UserMessage
        agent_message = $AgentMessage
    } | ConvertTo-Json -Compress
    [Console]::Out.WriteLine($out)
}

try {
    $rawInput = [Console]::In.ReadToEnd()
    if ([string]::IsNullOrWhiteSpace($rawInput)) {
        Write-Allow
        exit 0
    }

    $payload = $rawInput | ConvertFrom-Json -ErrorAction Stop
    $command = [string]$payload.command

    if ([string]::IsNullOrWhiteSpace($command)) {
        Write-Allow
        exit 0
    }

    $trimmed = $command.Trim()

    # Allow the project-approved wrapper script.
    if ($trimmed -match '(^|\s)(\.\\|\.\/)?scripts[\\/]+git-custom\.ps1(\s|$)') {
        Write-Allow
        exit 0
    }

    # Block any direct git invocation.
    if ($trimmed -match '^\s*git(\s|$)') {
        Write-Deny `
            -UserMessage "Direct git commands are blocked for this project. Use: .\scripts\git-custom.ps1 <git-args>" `
            -AgentMessage "Policy hook blocked direct git command. Re-run through .\scripts\git-custom.ps1."
        exit 0
    }

    Write-Allow
    exit 0
}
catch {
    Write-Deny `
        -UserMessage "Git command policy hook failed. Command execution was blocked for safety." `
        -AgentMessage ("Hook error: " + $_.Exception.Message)
    exit 0
}
