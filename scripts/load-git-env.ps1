# Loads git.env into the current PowerShell session, then configures this
# repo's git identity and remote. Dot-source it so the env vars persist:
#
#   . .\scripts\load-git-env.ps1
#
# Never prints the PAT. Refuses classic/over-scoped tokens.
param(
  [string]$EnvFile = (Join-Path (Split-Path $PSScriptRoot -Parent) 'git.env')
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path $PSScriptRoot -Parent

if (-not (Test-Path $EnvFile)) {
  throw "Missing $EnvFile - copy git.env.example to git.env and fill it in."
}

# Parse KEY="value" / KEY=value lines, ignoring comments and blanks.
$values = @{}
foreach ($line in Get-Content $EnvFile) {
  $trimmed = $line.Trim()
  if (-not $trimmed -or $trimmed.StartsWith('#')) { continue }
  if ($trimmed -match '^([A-Z_][A-Z0-9_]*)=(.*)$') {
    $key = $matches[1]
    $val = $matches[2].Trim()
    if ($val.Length -ge 2 -and $val.StartsWith('"') -and $val.EndsWith('"')) {
      $val = $val.Substring(1, $val.Length - 2)
    }
    $values[$key] = $val
  }
}

if (-not $values['GIT_USER_NAME'] -or -not $values['GIT_USER_EMAIL']) {
  throw "git.env must define GIT_USER_NAME and GIT_USER_EMAIL."
}
if ($values['GIT_USER_EMAIL'] -eq 'you@example.com') {
  throw "git.env still has the placeholder email."
}

git -C $repoRoot config user.name  $values['GIT_USER_NAME']
git -C $repoRoot config user.email $values['GIT_USER_EMAIL']

if ($values['GIT_REMOTE_URL']) {
  $existing = git -C $repoRoot remote
  if ($existing -contains 'origin') {
    git -C $repoRoot remote set-url origin $values['GIT_REMOTE_URL']
  } else {
    git -C $repoRoot remote add origin $values['GIT_REMOTE_URL']
  }
}

# Non-secret values may live in the environment for GSD/Pages tooling.
$env:GSD_PAGES_BASE_URL = $values['GSD_PAGES_BASE_URL']

# -- PAT handling -------------------------------------------------
$pat = $values['GH_PAT']
Remove-Item Env:GIT_ASKPASS -ErrorAction SilentlyContinue

if ($pat) {
  if ($pat -match '^ghp_') {
    throw "Refusing classic PAT (ghp_). Create a fine-grained token scoped to C-Fu/kracked_designs with Contents Read+write."
  }
  if ($pat -notmatch '^github_pat_') {
    throw "Unrecognised GH_PAT format. Use a fine-grained GitHub PAT (github_pat_...) or leave GH_PAT empty."
  }

  $askpass = Join-Path $env:TEMP 'gsd-git-askpass.ps1'
  # Credential helper protocol: "get" prints username/password; store/erase no-op.
  @'
param([string]$Operation, [string]$Uri)
if ($Operation -eq 'get') {
  "username=x-access-token"
  "password=$env:GH_PAT"
}
'@ | Set-Content -Path $askpass -Encoding UTF8

  $env:GH_PAT = $pat
  $env:GIT_ASKPASS = $askpass
  $env:GIT_ASKPASS_REQUIRE = 'force'
  Write-Host "PAT configured via GIT_ASKPASS (fine-grained). Plain 'git push' will not prompt." -ForegroundColor Green
} else {
  Write-Host "No GH_PAT set - git push will use your credential manager / SSH as usual." -ForegroundColor Yellow
}

Write-Host "Loaded git.env for '$($values['GIT_USER_NAME']) <$($values['GIT_USER_EMAIL'])>' (repo-local)." -ForegroundColor Green
Write-Host "Tip: open a NEW terminal after loading, then run /gsd commands so the SDK inherits these values." -ForegroundColor Cyan
