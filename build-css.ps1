# Rebuilds tailwind.css (run this after you add NEW Tailwind classes to index.html or app.js).
# Usage (PowerShell):  .\build-css.ps1
$ErrorActionPreference = 'Stop'
$exe = Join-Path $env:TEMP 'tailwindcss-v3.4.17.exe'
if (-not (Test-Path $exe)) {
  Write-Host 'Downloading Tailwind CLI (one time)...'
  Invoke-WebRequest -UseBasicParsing -OutFile $exe `
    -Uri 'https://github.com/tailwindlabs/tailwindcss/releases/download/v3.4.17/tailwindcss-windows-x64.exe'
}
& $exe -i "$PSScriptRoot\tailwind.input.css" -o "$PSScriptRoot\tailwind.css" `
  --content "$PSScriptRoot\index.html,$PSScriptRoot\app.js" --minify
Write-Host 'Done: tailwind.css updated. Upload it to GitHub together with the other files.'
