# Lets phones on the same Wi-Fi open the app for testing. Shares only the built app in dist/, read only. Run npm run build first.
# Press Ctrl+C to stop.
param([string]$Bind = '0.0.0.0', [int]$Port = 8125)
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\dist').Replace('Microsoft.PowerShell.Core\FileSystem::', ''))
$types = @{ '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.png' = 'image/png'; '.webmanifest' = 'application/manifest+json' }
$server = New-Object Net.Sockets.TcpListener ([Net.IPAddress]::Parse($Bind)), $Port
$server.Start()
$ip = (Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway } | Select-Object -First 1).IPv4Address.IPAddress
Write-Host "On your phone, open:  http://${ip}:$Port"
Write-Host 'Keep this window open. Press Ctrl+C to stop.'
$waiting = @()
try {
  while ($true) {
    while ($server.Pending()) { $waiting += @{ c = $server.AcceptTcpClient(); t = Get-Date } }
    $later = @()
    foreach ($w in $waiting) {
      $c = $w.c
      try {
        if ($c.Available -eq 0) {
          if (((Get-Date) - $w.t).TotalSeconds -lt 10) { $later += $w } else { $c.Close() }
          continue
        }
        $s = $c.GetStream(); $s.ReadTimeout = 2000; $s.WriteTimeout = 5000
        $buf = New-Object byte[] 16384
        $n = $s.Read($buf, 0, $buf.Length)
        $line = ([Text.Encoding]::ASCII.GetString($buf, 0, $n) -split "`r`n")[0]
        $code = '404 Not Found'; $type = 'text/plain'; $body = [Text.Encoding]::ASCII.GetBytes('Not found')
        if ($line -match '^(GET|HEAD) (/[^ ?]*)') {
          $head = $Matches[1] -eq 'HEAD'
          $p = [Uri]::UnescapeDataString($Matches[2]); if ($p -eq '/') { $p = '/index.html' }
          $f = [IO.Path]::GetFullPath($root + ($p -replace '/', '\'))
          if ($f.StartsWith($root + '\') -and $types[[IO.Path]::GetExtension($f)] -and [IO.File]::Exists($f)) {
            $code = '200 OK'; $type = $types[[IO.Path]::GetExtension($f)]; $body = [IO.File]::ReadAllBytes($f)
          }
        }
        $h = [Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $code`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n")
        $s.Write($h, 0, $h.Length)
        if (-not $head) { $s.Write($body, 0, $body.Length) }
        $c.Close()
      } catch { $c.Close() }
    }
    $waiting = $later
    Start-Sleep -Milliseconds 15
  }
} finally { $server.Stop() }
