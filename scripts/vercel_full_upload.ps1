$ErrorActionPreference='Stop'
$token = '1ubD1Gv1YWG6dKMwei8T40Xs'
$root = Get-Location
function Get-Files([string]$rootPath){ Get-ChildItem -Path $rootPath -Recurse -File -Force | Where-Object { $_.FullName -notmatch '\\.git' } }
$roots = @('.next','public','package.json','next.config.ts')
$paths = @()
foreach($r in $roots){
    if(Test-Path $r){
        if((Get-Item $r).PSIsContainer){
            Get-Files $r | ForEach-Object { $paths += $_.FullName }
        } else {
            $paths += (Join-Path (Get-Location) $r)
        }
    }
}
if($paths.Count -eq 0){ Write-Host 'No files found to upload'; exit 1 }
$files = @()
$shaToPath = @{}
foreach($p in $paths){
    $bytes = [System.IO.File]::ReadAllBytes($p)
    $sha1 = ([System.Security.Cryptography.SHA1]::Create()).ComputeHash($bytes)
    $sha = ''
    foreach($b in $sha1){ $sha += $b.ToString('x2') }
    $rel = $p.Substring((Get-Location).Path.Length+1).Replace('\\','/')
    $files += @{file=$rel; sha=$sha; size=$bytes.Length}
    if(-not $shaToPath.ContainsKey($sha)){ $shaToPath[$sha] = @() }
    $shaToPath[$sha] += $p
}
$body = @{ name='idps-deploy'; files=$files; target='production' } | ConvertTo-Json -Depth 20
Write-Host 'Creating deployment (step 1) with' $files.Count 'files...'
try{
    $resp = Invoke-RestMethod -Uri 'https://api.vercel.com/v13/now/deployments' -Method POST -Headers @{Authorization = "Bearer $token"; 'Content-Type'='application/json'} -Body $body -ErrorAction Stop
} catch {
    $rawErr = ''
    try { $rawErr = $_.Exception.Response.GetResponseStream() | ForEach-Object { (New-Object System.IO.StreamReader($_)).ReadToEnd() } } catch {}
    $err = $rawErr
    $err | Out-File -FilePath vercel-deploy-raw-error.txt -Encoding utf8
    $json = $err | ConvertFrom-Json
    if($json.error -and $json.error.missing){
        $missing = $json.error.missing
        Write-Host 'Server expects' $missing.Count 'missing files to be uploaded.'
        # upload missing files in small batches to avoid large payloads
        $toUpload = @()
        foreach($sha in $missing){
            if($shaToPath.ContainsKey($sha)){
                foreach($path in $shaToPath[$sha]){
                    $bytes = [System.IO.File]::ReadAllBytes($path)
                    $b64 = [System.Convert]::ToBase64String($bytes)
                    $rel = $path.Substring((Get-Location).Path.Length+1).Replace('\\','/')
                    $toUpload += @{file=$rel; data=$b64}
                }
            } else {
                Write-Host "Warning: did not find local file for sha $sha"
            }
        }
        $logFile = 'vercel-upload-log.txt'
        Write-Host "Uploading $($toUpload.Count) files in batches of 10..."
        $i = 0
        while($i -lt $toUpload.Count){
            $batch = $toUpload[$i..([Math]::Min($i+9, $toUpload.Count-1))]
            $uploadBody = @{ files = $batch } | ConvertTo-Json -Depth 20
            Write-Host "Uploading batch $([int]([Math]::Floor($i/10)+1)) with $($batch.Count) files..."
            try{
                $uResp = Invoke-RestMethod -Uri 'https://api.vercel.com/v1/now/files' -Method POST -Headers @{Authorization = "Bearer $token"; 'Content-Type'='application/json'} -Body $uploadBody -ErrorAction Stop
                ($uResp | ConvertTo-Json -Depth 5) | Out-File -FilePath $logFile -Append -Encoding utf8
                Write-Host "Batch uploaded OK"
            } catch {
                $r = ''
                try{ $r = $_.Exception.Response.GetResponseStream() | ForEach-Object { (New-Object System.IO.StreamReader($_)).ReadToEnd() } } catch {}
                "UPLOAD ERROR (batch $([int]([Math]::Floor($i/10)+1))): $r" | Out-File -FilePath $logFile -Append -Encoding utf8
                Write-Host "Batch upload failed; logged to $logFile"
                exit 1
            }
            $i += 10
        }
        Write-Host 'All batches uploaded. Checking upload log:'
        if(Test-Path $logFile){ Get-Content $logFile -Tail 20 }
        # Retry deployment creation
        Write-Host 'Retrying deployment creation (step 2)...'
        try{
            $resp2 = Invoke-RestMethod -Uri 'https://api.vercel.com/v13/now/deployments' -Method POST -Headers @{Authorization = "Bearer $token"; 'Content-Type'='application/json'} -Body $body -ErrorAction Stop
            $resp2 | ConvertTo-Json -Depth 5 | Out-File -FilePath vercel-deploy-final.json -Encoding utf8
            Write-Host 'Saved final deployment response to vercel-deploy-final.json'
        } catch {
            $raw = ''
            try{ $raw = $_.Exception.Response.GetResponseStream() | ForEach-Object { (New-Object System.IO.StreamReader($_)).ReadToEnd() } } catch{}
            "FINAL DEPLOY ERROR: $raw" | Out-File -FilePath vercel-deploy-raw-error.txt -Append -Encoding utf8
            Write-Host 'Final deployment failed; see vercel-deploy-raw-error.txt'
            exit 1
        }
    } else {
        Write-Host 'Unexpected error creating deployment:' $err
        exit 1
    }
    exit 0
}
$resp | ConvertTo-Json -Depth 5 | Out-File -FilePath vercel-deploy-final.json -Encoding utf8
Write-Host 'Saved deployment response to vercel-deploy-final.json'