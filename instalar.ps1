# Prepara o computador para o EditAI (Windows). Instala so o que faltar e nao apaga nada.
# Uso: powershell -ExecutionPolicy Bypass -File .\instalar.ps1
Set-Location -LiteralPath $PSScriptRoot
function Tem($p) { [bool](Get-Command $p -ErrorAction SilentlyContinue) }
function Atualiza-Caminho {
  $novos = "$([Environment]::GetEnvironmentVariable('Path','Machine'));$([Environment]::GetEnvironmentVariable('Path','User'))"
  # Sem repetir pastas: com o Path longo demais, o terminal do Windows para de funcionar.
  $vistas = @{}
  $env:Path = ("$env:Path;$novos".Split(';') | Where-Object { $_ -and -not $vistas.ContainsKey($_.TrimEnd('\').ToLower()) } | ForEach-Object { $vistas[$_.TrimEnd('\').ToLower()] = 1; $_ }) -join ';'
}
function Node-Ok {
  if (-not (Tem node)) { return $false }
  $v = (& node -p 'process.versions.node').Split('.')
  return ([int]$v[0] -gt 22) -or ([int]$v[0] -eq 22 -and [int]$v[1] -ge 19)
}
function Instala($id, $nome) {
  Write-Host "`nInstalando $nome..."
  if (-not (Tem winget)) {
    Write-Host 'Falta o winget. Na Microsoft Store, instale o "Instalador de Aplicativo" e rode este instalador de novo.'
    exit 1
  }
  & winget install --id $id -e --source winget --accept-source-agreements --accept-package-agreements | Out-Host
  Atualiza-Caminho
}

Write-Host 'EditAI: preparando o computador. Pode levar alguns minutos na primeira vez.'
Atualiza-Caminho
if (-not (Node-Ok)) { Instala 'OpenJS.NodeJS.LTS' 'o Node.js' }
if (-not (Node-Ok)) { Write-Host "`nFeche esta janela, abra outra e rode o instalador de novo. Se repetir, baixe o Node.js em https://nodejs.org"; exit 1 }
if (-not (Tem ffmpeg)) { Instala 'Gyan.FFmpeg' 'o FFmpeg' }

$motor = 'skills\hyperframes\scripts\plugin-cli.mjs'
if (-not (Test-Path (Join-Path $HOME ".claude\$motor")) -and -not (Test-Path (Join-Path $HOME ".agents\$motor"))) {
  Write-Host "`nInstalando o HyperFrames..."
  New-Item -ItemType Directory -Force -Path (Join-Path $HOME '.claude') | Out-Null
  Push-Location $HOME
  $registro = Join-Path ([IO.Path]::GetTempPath()) 'editai-instalar.txt'
  cmd /c "npx.cmd -y hyperframes skills < nul > ""$registro"" 2>&1"
  $deu = $LASTEXITCODE
  Pop-Location
  if ($deu -ne 0) { Get-Content $registro | Where-Object { $_ -notmatch 'npm warn' } | Select-Object -Last 15 }
  if ($deu -ne 0) { Write-Host "`nO HyperFrames nao instalou. Confira a internet e rode de novo."; exit 1 }
}
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Write-Host "`nColocando os comandos do EditAI no Claude Code e no Codex..."
& node core/comandos.mjs
if ($LASTEXITCODE -ne 0) { exit 1 }
Write-Host "`nBaixando o navegador que grava o video (so na primeira vez)..."
& node core/navegador.mjs
if ($LASTEXITCODE -ne 0) { Write-Host 'Nao baixou agora. Ele baixa sozinho na primeira edicao.' }
& node core/conferir.mjs
exit $LASTEXITCODE
