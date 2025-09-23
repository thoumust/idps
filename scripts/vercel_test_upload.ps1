# Test script: upload a tiny file to Vercel files endpoint using VERCEL_TOKEN env var
$token = $env:VERCEL_TOKEN
if (-not $token) {
    Write-Host "Missing VERCEL_TOKEN environment variable"
    exit 2
}
$data = [System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes("hello"))
$body = @{ files = @(@{ file='test-upload.txt'; data=$data }) } | ConvertTo-Json -Depth 10
try {
    $response = Invoke-WebRequest -Uri 'https://api.vercel.com/v1/now/files' -Method POST -Headers @{ Authorization = "Bearer $token"; 'Content-Type' = 'application/json' } -Body $body -ErrorAction Stop
    Write-Host "Status:" $response.StatusCode
    Write-Host "Headers:"
    $response.Headers.GetEnumerator() | ForEach-Object { Write-Host ("  {0}: {1}" -f $_.Name, $_.Value) }
    Write-Host "Body:"
    Write-Host $response.Content
} catch {
    Write-Host "Request failed."
    if ($_.Exception.Response) {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $raw = $reader.ReadToEnd()
        Write-Host "Raw response:"
        Write-Host $raw
    } else {
        Write-Host $_.Exception.Message
    }
}
