$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 48321
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://127.0.0.1:$port/")
$listener.Start()
Write-Host "单词本本地服务已启动: http://127.0.0.1:$port/ (内置 AI 无跨域代理)"

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".ico"  = "image/x-icon"
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $reqPath = $req.Url.LocalPath

    # Built-in CORS-free AI proxy for endpoints that omit Access-Control-Allow-Origin
    if ($reqPath -eq "/api/ai/chat/completions") {
      $res.Headers.Add("Access-Control-Allow-Origin", "*")
      $res.Headers.Add("Access-Control-Allow-Methods", "POST, OPTIONS")
      $res.Headers.Add("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Target-Base")

      if ($req.HttpMethod -eq "OPTIONS") {
        $res.StatusCode = 204
        $res.OutputStream.Close()
        continue
      }

      try {
        $reader = [System.IO.StreamReader]::new($req.InputStream, [System.Text.Encoding]::UTF8)
        $bodyText = $reader.ReadToEnd()
        $reader.Close()

        $targetBase = $req.Headers["X-Target-Base"]
        if ([string]::IsNullOrWhiteSpace($targetBase)) {
          $targetBase = "https://sub.bandaoapi.com/v1"
        }
        $targetBase = $targetBase.TrimEnd("/")
        $targetUrl = "$targetBase/chat/completions"
        $authHeader = $req.Headers["Authorization"]

        $httpReq = [System.Net.HttpWebRequest]::Create($targetUrl)
        $httpReq.Method = "POST"
        $httpReq.ContentType = "application/json; charset=utf-8"
        $httpReq.Timeout = 60000
        if (-not [string]::IsNullOrWhiteSpace($authHeader)) {
          $httpReq.Headers["Authorization"] = $authHeader
        }
        $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($bodyText)
        $httpReq.ContentLength = $bodyBytes.Length
        $reqStream = $httpReq.GetRequestStream()
        $reqStream.Write($bodyBytes, 0, $bodyBytes.Length)
        $reqStream.Close()

        try {
          $httpResp = $httpReq.GetResponse()
          $statusCode = [int]$httpResp.StatusCode
          $respStream = $httpResp.GetResponseStream()
          $sr = [System.IO.StreamReader]::new($respStream, [System.Text.Encoding]::UTF8)
          $respText = $sr.ReadToEnd()
          $sr.Close()
          $httpResp.Close()
        } catch [System.Net.WebException] {
          if ($_.Exception.Response) {
            $errResp = $_.Exception.Response
            $statusCode = [int]$errResp.StatusCode
            $sr = [System.IO.StreamReader]::new($errResp.GetResponseStream(), [System.Text.Encoding]::UTF8)
            $respText = $sr.ReadToEnd()
            $sr.Close()
          } else {
            $statusCode = 502
            $respText = "{`"error`":{`"message`":`"$($_.Exception.Message -replace '"','\"')`"}}"
          }
        }

        $res.StatusCode = $statusCode
        $res.ContentType = "application/json; charset=utf-8"
        $outBytes = [System.Text.Encoding]::UTF8.GetBytes($respText)
        $res.ContentLength64 = $outBytes.Length
        $res.OutputStream.Write($outBytes, 0, $outBytes.Length)
      } catch {
        $res.StatusCode = 500
        $res.ContentType = "application/json; charset=utf-8"
        $errJson = "{`"error`":{`"message`":`"$($_.Exception.Message -replace '"','\"')`"}}"
        $outBytes = [System.Text.Encoding]::UTF8.GetBytes($errJson)
        $res.ContentLength64 = $outBytes.Length
        $res.OutputStream.Write($outBytes, 0, $outBytes.Length)
      }
      $res.OutputStream.Close()
      continue
    }

    if ($reqPath -eq "/") { $reqPath = "/index.html" }
    $rel = $reqPath.TrimStart("/").Replace("/", "\")
    $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))

    if ($full.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $full -PathType Leaf)) {
      $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
      $res.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($full)
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $res.StatusCode = 404
      $msg = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
      $res.OutputStream.Write($msg, 0, $msg.Length)
    }
    $res.OutputStream.Close()
  }
} finally {
  $listener.Stop()
}
