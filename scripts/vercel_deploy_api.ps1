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
foreach($p in $paths){
    $bytes = [System.IO.File]::ReadAllBytes($p)
    $sha1 = ([System.Security.Cryptography.SHA1]::Create()).ComputeHash($bytes)
    $sha = ''
    foreach($b in $sha1){ $sha += $b.ToString('x2') }
    $rel = $p.Substring((Get-Location).Path.Length+1).Replace('\\','/')
    $files += @{file=$rel; sha=$sha; size=$bytes.Length}
}
$body = @{ name='idps-deploy'; files=$files; target='production' } | ConvertTo-Json -Depth 10
Write-Host 'Creating deployment with' $files.Count 'files...'
$resp = Invoke-RestMethod -Uri 'https://api.vercel.com/v13/now/deployments' -Method POST -Headers @{Authorization = "Bearer $token"; 'Content-Type'='application/json'} -Body $body -ErrorAction Stop
$resp | ConvertTo-Json -Depth 5 | Out-File -FilePath vercel-deploy-response.json -Encoding utf8
Write-Host 'Saved deployment response to vercel-deploy-response.json'