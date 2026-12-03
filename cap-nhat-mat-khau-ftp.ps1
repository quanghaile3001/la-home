# Cap nhat mat khau FTP La Home trong file _netrc (chay tren may Windows nay).
# Mat khau chi nhap o day, khong hien len man hinh, khong gui cho ai.

$hostIp  = '157.10.201.119'
$user    = 'lahomecomvn'
$netrc   = Join-Path $env:USERPROFILE '_netrc'

$sec = Read-Host "Nhap mat khau FTP moi cho $user@$hostIp" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
try { $pass = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }

if ([string]::IsNullOrWhiteSpace($pass)) { Write-Host 'Chua nhap mat khau, dung lai.' -ForegroundColor Yellow; exit 1 }
if ($pass -match '\s') { Write-Host 'Mat khau co khoang trang - _netrc khong ho tro. Dung lai.' -ForegroundColor Yellow; exit 1 }

# Doc cac muc hien co, giu nguyen muc cua may khac
$entries = New-Object System.Collections.ArrayList
if (Test-Path $netrc) {
  Copy-Item $netrc "$netrc.bak" -Force
  $tokens = (Get-Content $netrc -Raw) -split '\s+' | Where-Object { $_ }
  $cur = $null
  for ($i = 0; $i -lt $tokens.Count; $i++) {
    switch ($tokens[$i]) {
      'machine'  { $cur = [ordered]@{ machine = $tokens[++$i]; login = ''; password = '' }; [void]$entries.Add($cur) }
      'login'    { if ($cur) { $cur.login = $tokens[++$i] } }
      'password' { if ($cur) { $cur.password = $tokens[++$i] } }
    }
  }
}

$found = $entries | Where-Object { $_.machine -eq $hostIp }
if ($found) { foreach ($e in $found) { $e.login = $user; $e.password = $pass } }
else { [void]$entries.Add([ordered]@{ machine = $hostIp; login = $user; password = $pass }) }

$lines = $entries | ForEach-Object { "machine $($_.machine) login $($_.login) password $($_.password)" }
[IO.File]::WriteAllText($netrc, (($lines -join "`r`n") + "`r`n"), (New-Object Text.UTF8Encoding $false))
$pass = $null

# Thu dang nhap
$code = & curl.exe -s --netrc "ftp://$hostIp/" -o NUL -w '%{response_code}'
if ($code -eq '226' -or $code -eq '250') {
  Write-Host "Da cap nhat va dang nhap FTP thanh cong." -ForegroundColor Green
  Remove-Item "$netrc.bak" -Force -ErrorAction SilentlyContinue
} else {
  Write-Host "Da luu nhung dang nhap that bai (ma $code). Kiem tra lai mat khau, chay lai file nay." -ForegroundColor Red
  Write-Host "Ban sao file cu: $netrc.bak"
}
