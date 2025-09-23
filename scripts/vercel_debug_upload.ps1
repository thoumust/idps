$ErrorActionPreference='Stop'
$token='1ubD1Gv1YWG6dKMwei8T40Xs'
$sampleRel = (Get-ChildItem -Recurse -File -Path .next | Select-Object -First 1).FullName.Substring((Get-Location).Path.Length+1).Replace('\\','/')
$path = Join-Path (Get-Location) $sampleRel
Write-Host "Uploading single sample file: $sampleRel"
$bytes = [System.IO.File]::ReadAllBytes($path)
$b64 = [System.Convert]::ToBase64String($bytes)
$uploadBody = @{ files = @(@{ file = $sampleRel; data = $b64 }) } | ConvertTo-Json -Depth 10
try{
    $uResp = Invoke-RestMethod -Uri 'https://api.vercel.com/v1/now/files' -Method POST -Headers @{Authorization = "Bearer $token"; 'Content-Type'='application/json'} -Body $uploadBody -ErrorAction Stop
    $uResp | ConvertTo-Json -Depth 10 | Out-File -FilePath vercel-debug-upload-response.json -Encoding utf8
    Write-Host 'Upload response saved to vercel-debug-upload-response.json'
} catch {
    $raw = ''
    try{ $raw = $_.Exception.Response.GetResponseStream() | ForEach-Object { (New-Object System.IO.StreamReader($_)).ReadToEnd() } } catch{}
    $raw | Out-File -FilePath vercel-debug-upload-raw.txt -Encoding utf8
    Write-Host 'Upload failed; raw response saved to vercel-debug-upload-raw.txt'
}
