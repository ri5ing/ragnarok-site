<#
.SYNOPSIS
  RAGNAROK Windows (x64) Bootstrap Installer
.DESCRIPTION
  Verifies authorized GitHub collaborator access to the private RAGNAROK repository,
  clones or updates the private repository locally, and runs the internal installer.
  If your GitHub account lacks repository access, GitHub automatically denies access.
#>

[CmdletBinding()]
param(
  [string]$InstallDir = "$env:USERPROFILE\Ragnarok"
)

$ErrorActionPreference = "Stop"
$Repo = "ri5ing/ragnarok"

Write-Host "[RAGNAROK] Checking GitHub access for private repository $Repo..." -ForegroundColor Cyan

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host "[RAGNAROK] Installing Git via winget..." -ForegroundColor Cyan
    winget install --id Git.Git --exact --accept-source-agreements --accept-package-agreements | Out-Null
    $env:PATH = "$env:ProgramFiles\Git\cmd;$env:PATH"
  } else {
    throw "Git is required. Install Git for Windows and retry."
  }
}

$accessOk = $false
$cloneMethod = "https"

$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"

if (Get-Command gh -ErrorAction SilentlyContinue) {
  $null = cmd /c "gh auth status >nul 2>&1"
  if ($LASTEXITCODE -eq 0) {
    $null = cmd /c "gh api repos/$Repo --silent >nul 2>&1"
    if ($LASTEXITCODE -eq 0) {
      $accessOk = $true
      $cloneMethod = "gh"
    }
  }
}

if (-not $accessOk) {
  $null = cmd /c "git ls-remote https://github.com/$Repo.git HEAD >nul 2>&1"
  if ($LASTEXITCODE -eq 0) {
    $accessOk = $true
    $cloneMethod = "https"
  } else {
    $null = cmd /c "git ls-remote git@github.com:$Repo.git HEAD >nul 2>&1"
    if ($LASTEXITCODE -eq 0) {
      $accessOk = $true
      $cloneMethod = "ssh"
    }
  }
}

$ErrorActionPreference = $prevEap

if (-not $accessOk) {
  Write-Host ""
  Write-Host "[ACCESS DENIED] Your GitHub account does not have authorized access to private repository $Repo." -ForegroundColor Red
  Write-Host "  1. Ask the repository owner (ri5ing) to add your GitHub username as a collaborator." -ForegroundColor Yellow
  Write-Host "  2. Authenticate GitHub locally via 'gh auth login' (or configure Git credentials / SSH)." -ForegroundColor Yellow
  exit 1
}

Write-Host "[RAGNAROK] GitHub access verified ($cloneMethod). Syncing $Repo -> $InstallDir..." -ForegroundColor Green

if (Test-Path (Join-Path $InstallDir ".git")) {
  git -C $InstallDir pull --ff-only
  if ($LASTEXITCODE -ne 0) { throw "Failed updating existing RAGNAROK workspace." }
} else {
  if ($cloneMethod -eq "gh") {
    gh repo clone $Repo $InstallDir
  } elseif ($cloneMethod -eq "ssh") {
    git clone "git@github.com:$Repo.git" $InstallDir
  } else {
    git clone "https://github.com/$Repo.git" $InstallDir
  }
  if ($LASTEXITCODE -ne 0) { throw "[ACCESS DENIED] Unable to clone private repository $Repo." }
}

$innerInstaller = Join-Path $InstallDir "installer\install.ps1"
if (-not (Test-Path $innerInstaller)) {
  throw "Expected internal installer missing at $innerInstaller"
}

Write-Host "[RAGNAROK] Running RAGNAROK installer..." -ForegroundColor Cyan
& $innerInstaller -InstallDir $InstallDir
