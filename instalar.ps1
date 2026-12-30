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

# Legenda no tempo exato: baixa o whisper.cpp do repositorio oficial, sempre a mesma versao, e so usa se a soma conferir.
$ouvido = Join-Path $HOME '.editai\whisper'
if (-not (Tem whisper-cli) -and -not (Test-Path (Join-Path $ouvido 'whisper-cli.exe'))) {
  Write-Host "`nInstalando o whisper (legenda no tempo exato)..."
  $arm = $env:PROCESSOR_ARCHITECTURE -eq 'ARM64'
  $pacote = if ($arm) { 'whisper-bin-win-cpu-arm64.zip' } else { 'whisper-bin-x64.zip' }
  $soma = if ($arm) { '4e522946827dcbc517d3cd7ee8d6cfe760e8143076924ac8513622694aa3ccfd' } else { 'ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b' }
  $zip = Join-Path ([IO.Path]::GetTempPath()) "editai-$pacote"
  $solto = Join-Path ([IO.Path]::GetTempPath()) "editai-whisper-$PID"
  try {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -UseBasicParsing -Uri "https://github.com/ggml-org/whisper.cpp/releases/download/b5907/$pacote" -OutFile $zip
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $zip).Hash -ne $soma) { throw 'O arquivo baixado nao confere com o original.' }
    Expand-Archive -LiteralPath $zip -DestinationPath $solto -Force
    $exe = Get-ChildItem -Path $solto -Recurse -Filter 'whisper-cli.exe' | Select-Object -First 1
    if (-not $exe) { throw 'O pacote veio sem o whisper-cli.' }
    New-Item -ItemType Directory -Force -Path $ouvido | Out-Null
    Copy-Item -Path (Join-Path $exe.DirectoryName '*') -Destination $ouvido -Recurse -Force
    # Fora do modo Stop: a ajuda sai pelo canal de erro, e o PowerShell 5 confundiria isso com falha.
    $ErrorActionPreference = 'Continue'
    cmd /c """$(Join-Path $ouvido 'whisper-cli.exe')"" --help > nul 2>&1"
    $abriu = $LASTEXITCODE -eq 0
    $ErrorActionPreference = 'Stop'
    if (-not $abriu) { Remove-Item -LiteralPath $ouvido -Recurse -Force -ErrorAction SilentlyContinue; throw 'O whisper nao abriu. Instale o "Visual C++ Redistributable" da Microsoft e rode de novo.' }
  } catch { Write-Host "O whisper nao instalou: $($_.Exception.Message) A edicao funciona, mas a legenda pode ficar um pouco fora do tempo." }
  finally { $ErrorActionPreference = 'Continue'; Remove-Item -LiteralPath $zip, $solto -Recurse -Force -ErrorAction SilentlyContinue }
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
