$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$tmp=Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
$edge="${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
New-Item $tmp -ItemType Directory | Out-Null
try {
  Copy-Item "$root/assets","$root/src" $tmp -Recurse
  Copy-Item "$PSScriptRoot/check.js" $tmp
  $html=Get-Content "$root/index.html" -Raw -Encoding utf8
  $html=$html.Replace('<script src="src/game.js">','<script>localStorage.groveAdventure=JSON.stringify({gold:123}); window.requestAnimationFrame=()=>0; window.onerror=m=>document.title="FAIL "+m</script><script src="src/game.js">')
  $html.Replace('</html>','<script src="check.js"></script></html>') | Set-Content "$tmp/index.html" -Encoding utf8
  $dom=& $edge --headless --disable-gpu --no-first-run "--user-data-dir=$tmp/profile" --virtual-time-budget=4500 --dump-dom "$tmp/index.html" | Out-String
  $title=[regex]::Match($dom,'(?s)<title>(.*?)</title>').Groups[1].Value
  if($title -notmatch '^PASS \d+$'){throw "Test failure: $title"}
  $title
} finally {
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
