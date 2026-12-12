param(
  [string]$StateFile,
  [switch]$ValidateOnly
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($StateFile)) {
  Add-Type -AssemblyName System.Windows.Forms
  $dialog = New-Object System.Windows.Forms.OpenFileDialog
  $dialog.Title = "Choose the exported MYSISTERKEEPER update"
  $dialog.Filter = "MYSISTERKEEPER update (*.json)|*.json|All files (*.*)|*.*"
  $dialog.FileName = "mysisterskeeper-site-update.json"
  if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
    Write-Host "No update file selected."
    return
  }
  $StateFile = $dialog.FileName
}

$resolvedStateFile = Resolve-Path -LiteralPath $StateFile
if ((Get-Item -LiteralPath $resolvedStateFile).Length -gt 10MB) {
  throw "The exported update is larger than 10 MB."
}

try {
  $state = Get-Content -LiteralPath $resolvedStateFile -Raw -Encoding UTF8 | ConvertFrom-Json
} catch {
  throw "The selected file is not valid JSON: $($_.Exception.Message)"
}

foreach ($collection in @("pages", "videos", "photos", "sponsors")) {
  if ($null -eq $state.$collection -or $state.$collection -isnot [System.Array]) {
    throw "The update is missing a valid '$collection' list. Export a fresh update from Developer mode."
  }
}
if ($null -eq $state.colors -or $null -eq $state.contact) {
  throw "The update is missing site colors or contact details. Export a fresh update from Developer mode."
}

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $repoRoot
try {
  $root = (git rev-parse --show-toplevel).Trim()
  if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($root)) {
    throw "This helper must run inside the MYSISTERKEEPER Git repository."
  }
  if ([System.IO.Path]::GetFullPath($root) -ne [System.IO.Path]::GetFullPath($repoRoot)) {
    throw "Run publish-site.cmd from the MYSISTERKEEPER project folder."
  }

  $remote = (git remote get-url origin).Trim()
  if ($LASTEXITCODE -ne 0 -or $remote -notmatch "github\.com[:/]Donellkoe/MYSISTERKEEPER(?:\.git)?$") {
    throw "The origin remote is not Donellkoe/MYSISTERKEEPER."
  }

  $branch = (git branch --show-current).Trim()
  if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($branch)) {
    throw "Could not determine the current Git branch."
  }

  $status = git status --porcelain --untracked-files=all
  if ($LASTEXITCODE -ne 0) {
    throw "Could not check the Git working tree."
  }
  if (-not $ValidateOnly -and -not [string]::IsNullOrWhiteSpace(($status -join "`n"))) {
    throw "The project has uncommitted changes. Commit or move them before publishing site content."
  }

  $pagesJson = gh api repos/Donellkoe/MYSISTERKEEPER/pages
  if ($LASTEXITCODE -ne 0) {
    throw "GitHub CLI could not read the Pages settings. Sign in with GitHub CLI and try again."
  }
  $pages = $pagesJson | ConvertFrom-Json
  $pagesBranch = $pages.source.branch
  if ([string]::IsNullOrWhiteSpace($pagesBranch) -or $branch -ne $pagesBranch) {
    throw "This branch ('$branch') is not the GitHub Pages source branch ('$pagesBranch'). Switch to the source branch and retry."
  }

  if ($ValidateOnly) {
    Write-Host "Update is valid. It will publish to the GitHub Pages source branch '$branch'."
    return
  }

  Write-Host ""
  Write-Host "This will replace the live site's editable content and push it to '$branch'."
  Write-Host "The public site will display uploaded photos and logos included in this update."
  if ((Read-Host "Type PUBLISH to continue") -cne "PUBLISH") {
    Write-Host "Publishing cancelled."
    return
  }

  $stateJson = ConvertTo-Json -InputObject $state -Depth 100 -Compress
  $stateString = ConvertTo-Json -InputObject $stateJson -Compress
  $publishedScript = "window.WAOSK_PUBLISHED_STATE = JSON.parse($stateString);`n"
  $utf8NoBom = New-Object System.Text.UTF8Encoding -ArgumentList $false
  [System.IO.File]::WriteAllText((Join-Path $repoRoot "site-content.js"), $publishedScript, $utf8NoBom)

  $indexPath = Join-Path $repoRoot "index.html"
  $index = Get-Content -LiteralPath $indexPath -Raw -Encoding UTF8
  $version = [DateTime]::UtcNow.ToString("yyyyMMddHHmmss")
  $updatedIndex = [regex]::Replace($index, 'site-content\.js\?v=[^"]+', "site-content.js?v=$version", 1)
  if ($updatedIndex -eq $index) {
    throw "Could not update the site-content.js cache version in index.html."
  }
  [System.IO.File]::WriteAllText($indexPath, $updatedIndex, $utf8NoBom)

  git add -- site-content.js index.html
  if ($LASTEXITCODE -ne 0) {
    throw "Could not stage the published site content."
  }
  git commit -m "Publish website content update"
  if ($LASTEXITCODE -ne 0) {
    throw "Could not create the publication commit."
  }
  git push origin $branch
  if ($LASTEXITCODE -ne 0) {
    throw "The publication commit was created, but GitHub rejected the push. Review Git status and try again."
  }

  Write-Host ""
  Write-Host "Update pushed. GitHub Pages will publish it shortly."
} finally {
  Pop-Location
}
