param(
  [string]$BaseUrl = "http://localhost:3000",
  [int]$DurationSeconds = 145
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
$outputFile = Join-Path $PSScriptRoot "neeraj-fitness-demo.mp4"
$vlc = "C:\Program Files\VideoLAN\VLC\vlc.exe"
$frontendUrl = [Uri]$BaseUrl

function Get-Mp4DurationSeconds([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) { return $null }
  $bytes = [IO.File]::ReadAllBytes($Path)
  $data = [Text.Encoding]::ASCII.GetString($bytes)
  $index = $data.IndexOf("mvhd", [StringComparison]::Ordinal)
  if ($index -lt 0 -or $bytes.Length -lt ($index + 24)) { return $null }
  $version = $bytes[$index + 4]
  $scaleOffset = if ($version -eq 1) { $index + 24 } else { $index + 16 }
  $durationOffset = if ($version -eq 1) { $index + 28 } else { $index + 20 }
  if ($bytes.Length -lt ($durationOffset + 4)) { return $null }
  [uint64]$timescale = [uint64]$bytes[$scaleOffset] * 16777216 + [uint64]$bytes[$scaleOffset + 1] * 65536 + [uint64]$bytes[$scaleOffset + 2] * 256 + [uint64]$bytes[$scaleOffset + 3]
  if ($timescale -eq 0) { return $null }
  [uint64]$duration = [uint64]$bytes[$durationOffset] * 16777216 + [uint64]$bytes[$durationOffset + 1] * 65536 + [uint64]$bytes[$durationOffset + 2] * 256 + [uint64]$bytes[$durationOffset + 3]
  if ($version -eq 1) {
    [uint64]$high = $duration
    [uint64]$low = [uint64]$bytes[$durationOffset + 4] * 16777216 + [uint64]$bytes[$durationOffset + 5] * 65536 + [uint64]$bytes[$durationOffset + 6] * 256 + [uint64]$bytes[$durationOffset + 7]
    $duration = $high * 4294967296 + $low
  }
  return [double]$duration / [double]$timescale
}

function Stop-RecorderBrowser([int]$Port) {
  $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($listener) { Stop-Process -Id $listener.OwningProcess -Force -ErrorAction SilentlyContinue }
}

if (-not (Test-Path -LiteralPath $vlc)) {
  throw "VLC was not found at its standard Windows installation path. Install VLC or update the path in this script."
}

try {
  $response = Invoke-WebRequest -Uri $BaseUrl -TimeoutSec 3
  if ($response.StatusCode -ne 200) { throw "Frontend returned HTTP $($response.StatusCode)." }
} catch {
  throw "The frontend is not responding at $BaseUrl. Start it with 'npm run dev -- --port $($frontendUrl.Port)' and retry."
}

if (Test-Path -LiteralPath $outputFile) {
  Remove-Item -LiteralPath $outputFile -Force
}

$logFile = Join-Path $env:TEMP "neeraj-fitness-vlc-capture.log"
$debugPort = Get-Random -Minimum 9300 -Maximum 9900
while (Get-NetTCPConnection -LocalPort $debugPort -State Listen -ErrorAction SilentlyContinue) {
  $debugPort = Get-Random -Minimum 9300 -Maximum 9900
}
$sout = "#transcode{vcodec=h264,vb=6000,fps=30,scale=1.25,acodec=none}:std{access=file,mux=mp4,dst='$outputFile'}"
$argumentLine = "screen:// --screen-fps=30 --no-audio --sout=`"$sout`" --run-time=$DurationSeconds --play-and-exit --intf=dummy --no-one-instance --file-logging --logfile=`"$logFile`""
$capture = Start-Process -FilePath $vlc -ArgumentList $argumentLine -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 2

try {
  $env:DEMO_BASE_URL = $BaseUrl
  $env:DEMO_DEBUG_PORT = "$debugPort"
  $recorderPath = Join-Path $PSScriptRoot "record-demo.mjs"
  $recorder = Start-Process -FilePath "node" -ArgumentList ('"' + $recorderPath + '"') -WorkingDirectory $repoRoot -PassThru -Wait -NoNewWindow
  if ($recorder.ExitCode -ne 0) { throw "Browser automation failed with exit code $($recorder.ExitCode). See $logFile for capture details." }
} catch {
  if (-not $capture.HasExited) { Stop-Process -Id $capture.Id -Force }
  Stop-RecorderBrowser $debugPort
  throw
} finally {
  Remove-Item Env:\DEMO_BASE_URL -ErrorAction SilentlyContinue
  Remove-Item Env:\DEMO_DEBUG_PORT -ErrorAction SilentlyContinue
}

if (-not (Test-Path -LiteralPath $outputFile) -or (Get-Item -LiteralPath $outputFile).Length -lt 1000000) {
  throw "The MP4 capture is missing or unexpectedly small. Check $logFile."
}

$deadline = (Get-Date).AddSeconds(90)
$duration = $null
while ((Get-Date) -lt $deadline) {
  $duration = Get-Mp4DurationSeconds $outputFile
  if ($duration -ge ($DurationSeconds - 2)) { break }
  Start-Sleep -Seconds 2
}
if (-not $duration -or $duration -lt ($DurationSeconds - 2)) {
  Stop-RecorderBrowser $debugPort
  throw "The recording ended at $([Math]::Round([double]$duration, 1)) seconds, short of the requested $DurationSeconds seconds. Check $logFile."
}
if (-not $capture.HasExited) { Stop-Process -Id $capture.Id -Force -ErrorAction SilentlyContinue }
Stop-RecorderBrowser $debugPort

Write-Output "Created $outputFile ($((Get-Item -LiteralPath $outputFile).Length) bytes, $([Math]::Round($duration, 2)) seconds)."
