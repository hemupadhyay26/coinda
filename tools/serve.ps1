# Test server for this computer only: http://localhost:8123
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\app')).Path
$types = @{ '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.png' = 'image/png'; '.webmanifest' = 'application/manifest+json' }
$l = New-Object Net.HttpListener
$l.Prefixes.Add('http://localhost:8123/'); $l.Start(); 'Serving http://localhost:8123'
while ($l.IsListening) {
  $c = $l.GetContext(); $r = $c.Response
  try {
    $p = $c.Request.Url.LocalPath; if ($p -eq '/') { $p = '/index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $root $p))
    $r.Headers.Add('Cache-Control', 'no-cache')
    if ($f.StartsWith($root + '\') -and (Test-Path -LiteralPath $f -PathType Leaf)) {
      $r.ContentType = $types[[IO.Path]::GetExtension($f)]
      $d = [IO.File]::ReadAllBytes($f); $r.ContentLength64 = $d.Length; $r.OutputStream.Write($d, 0, $d.Length)
    } else { $r.StatusCode = 404 }
  } catch { } finally { $r.Close() }
}
