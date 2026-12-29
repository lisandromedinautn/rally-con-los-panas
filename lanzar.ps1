# Abre el juego y el tunel escondidos, y muestra el link. Con -Apagar los cierra.
param([switch]$Apagar, [switch]$Prueba, [int]$Puerto = 3000)
$ErrorActionPreference = 'SilentlyContinue'
$dir = $PSScriptRoot; $estado = Join-Path $dir '.rally.json'; $logs = Join-Path $dir 'logs'
function Leer-Estado { if (Test-Path $estado) { try { return Get-Content $estado -Raw | ConvertFrom-Json } catch {} } return $null }
# el proceso guardado sigue siendo el mismo (los números se reusan: también se mira nombre y hora de arranque)
function Vive($p) { if (-not $p) { return $false } $q = Get-Process -Id $p.id; return ($q -and $q.ProcessName -eq $p.nombre -and [math]::Abs(($q.StartTime.ToUniversalTime() - [datetime]::Parse($p.hora).ToUniversalTime()).TotalSeconds) -lt 3) }
function Ficha($q) { return @{ id = $q.Id; nombre = $q.ProcessName; hora = $q.StartTime.ToString('o') } }
function Es-Rally($puerto) { try { $r = Invoke-WebRequest "http://127.0.0.1:$puerto/" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop; return $r.Content -match 'Rally Revancha' } catch { return $false } }
function Salir($cod) { if (-not $Prueba) { Write-Host ''; Write-Host '  Apretá una tecla para cerrar esta ventana.' -ForegroundColor DarkGray; try { [void][Console]::ReadKey($true) } catch {} } exit $cod }
function Apagar-Todo { $e = Leer-Estado; $algo = $false; if ($e) { foreach ($p in @($e.tunel, $e.juego)) { if (Vive $p) { Stop-Process -Id $p.id -Force -Confirm:$false; $algo = $true } }; Remove-Item $estado -Force -Confirm:$false }; return $algo }
# espera hasta $seg segundos (-1: sin límite) mirando el teclado: 1 apaga todo, Enter cierra solo la ventana
function Mirar-Teclas($seg) {
  if ($Prueba) { if ($seg -gt 0) { Start-Sleep $seg }; return }
  $fin = (Get-Date).AddSeconds($seg)
  while ($seg -lt 0 -or (Get-Date) -lt $fin) {
    try { $hay = [Console]::KeyAvailable } catch { if ($seg -gt 0) { Start-Sleep $seg }; return }
    if ($hay) {
      $k = [Console]::ReadKey($true)
      if ($k.KeyChar -eq '1') { Write-Host ''; Write-Host '  Apagando...'; [void](Apagar-Todo); Write-Host '  Listo, el juego y el tunel quedaron apagados.' -ForegroundColor Green; Start-Sleep 2; exit 0 }
      if ($k.Key -eq 'Enter') { exit 0 }
    } else { Start-Sleep -Milliseconds 150 }
  }
}
$e = Leer-Estado
Write-Host ''; Write-Host '  RALLY REVANCHA' -ForegroundColor Yellow; Write-Host ''

if ($Apagar) {
  if (Apagar-Todo) { Write-Host '  Listo, el juego y el tunel quedaron apagados.' -ForegroundColor Green } else { Write-Host '  No había nada prendido desde RALLY.bat.' }
  Salir 0
}

if (-not (Get-Command node)) { Write-Host '  Falta Node.js. Instalalo desde https://nodejs.org y volvé a abrir este archivo.' -ForegroundColor Red; Salir 1 }
if (-not (Test-Path "$dir\node_modules\three\build\three.module.js") -or -not (Test-Path "$dir\node_modules\ws\package.json")) { Write-Host '  Primera vez: bajo lo que falta...'; Push-Location $dir; & cmd /c 'npm install --omit=dev'; Pop-Location }
New-Item -ItemType Directory -Force $logs | Out-Null

# --- juego
$juego = $null; $puerto = $Puerto
if ($e -and (Vive $e.juego) -and (Es-Rally $e.puerto)) { $juego = $e.juego; $puerto = $e.puerto; Write-Host '  El juego ya estaba andando.' }
else {
  foreach ($q in $Puerto, 3100, 3200, 3300) { if (Es-Rally $q) { Write-Host "  Ya hay un Rally abierto en otra ventana (JUGAR.bat). Cerralo y volvé a probar." -ForegroundColor Red; Salir 1 }; if (-not (Get-NetTCPConnection -LocalPort $q -State Listen)) { $puerto = $q; break } }
  Write-Host '  Abriendo el juego...'; $env:PORT = "$puerto"
  $q = Start-Process node -ArgumentList 'server.js' -WorkingDirectory $dir -WindowStyle Hidden -PassThru -RedirectStandardOutput "$logs\juego.log" -RedirectStandardError "$logs\juego-errores.log"
  for ($i = 0; $i -lt 40 -and -not (Es-Rally $puerto); $i++) { Start-Sleep -Milliseconds 300; if ($q.HasExited) { break } }
  if (-not (Es-Rally $puerto)) { Write-Host "  El juego no arrancó. El motivo está en $logs" -ForegroundColor Red; Salir 1 }
  $juego = Ficha $q
}

# --- tunel
$link = ''; $tunel = $null
if ($e -and (Vive $e.tunel) -and $e.puerto -eq $puerto -and $e.link) { $tunel = $e.tunel; $link = $e.link; Write-Host '  El tunel ya estaba abierto.' }
else {
  $cf = (Get-Command cloudflared).Source; if (-not $cf) { $cf = "${env:ProgramFiles(x86)}\cloudflared\cloudflared.exe" }
  if (Test-Path $cf) {
    Write-Host '  Abriendo el tunel...'; $log = "$logs\tunel.log"; Remove-Item $log -Force -Confirm:$false
    $q = Start-Process $cf -ArgumentList "tunnel --url http://127.0.0.1:$puerto --logfile `"$log`"" -WindowStyle Hidden -PassThru
    for ($i = 0; $i -lt 60 -and -not $link; $i++) { Start-Sleep -Milliseconds 500; $m = Select-String -Path $log -Pattern 'https://[a-z0-9]+(-[a-z0-9]+)+\.trycloudflare\.com' | Select-Object -First 1; if ($m) { $link = $m.Matches[0].Value }; if ($q.HasExited) { break } }
    if ($link) { $tunel = Ficha $q } else { if (-not $q.HasExited) { Stop-Process -Id $q.Id -Force -Confirm:$false }; Write-Host '  El tunel no abrió. ¿Hay internet? Por la red local se puede jugar igual.' -ForegroundColor Red }
  } else { Write-Host '  Falta cloudflared (winget install --id Cloudflare.cloudflared). Sin eso se juega solo en la red local.' -ForegroundColor Red }
}
@{ puerto = $puerto; link = $link; juego = $juego; tunel = $tunel } | ConvertTo-Json | Set-Content $estado -Encoding UTF8

Write-Host ''; Write-Host "  Para vos:         http://127.0.0.1:$puerto"
if ($link) { Write-Host '  Para tus amigos:  ' -NoNewline; Write-Host $link -ForegroundColor Cyan; if (-not $Prueba) { Set-Clipboard $link; Write-Host '                    (ya está copiado, pegalo en el grupo)' -ForegroundColor DarkGray } }
if (-not $Prueba) { Start-Process "http://127.0.0.1:$puerto" }
Write-Host ''; Write-Host '  [1]      Apagar el juego (corta a todos)' -ForegroundColor Yellow; Write-Host '  [Enter]  Cerrar solo esta ventana: el juego sigue andando escondido'
if ($link) {
  $nom = $link -replace 'https://', ''; $ok = $false; Write-Host ''; Write-Host '  Esperando que el link responda (puede tardar unos minutos)' -NoNewline -ForegroundColor DarkGray
  $tope = if ($Prueba) { 1 } else { 60 }
  for ($i = 0; $i -lt $tope -and -not $ok; $i++) { try { $r = Invoke-RestMethod "https://cloudflare-dns.com/dns-query?name=$nom&type=A" -Headers @{ accept = 'application/dns-json' } -TimeoutSec 6 -ErrorAction Stop; $ok = [bool]$r.Answer } catch {}; if (-not $ok) { Write-Host '.' -NoNewline -ForegroundColor DarkGray; if ($i -lt $tope - 1) { Mirar-Teclas 10 } } }
  Write-Host ''; if ($ok) { Write-Host '  El link ya anda.' -ForegroundColor Green } else { Write-Host '  Todavía no responde. Dejalo unos minutos más y probá.' }
}
Mirar-Teclas -1
exit 0
