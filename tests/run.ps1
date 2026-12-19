param([string]$Standalone,[switch]$Migration,[switch]$Mobile)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$tmp=Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
$edge="${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
New-Item $tmp -ItemType Directory | Out-Null
try {
  Copy-Item "$root/assets","$root/src" $tmp -Recurse
  $test=if($Mobile){'mobile.js'}elseif($Migration){'migration.js'}else{'check.js'}
  Copy-Item "$PSScriptRoot/$test" $tmp
  $page=if($Standalone){$Standalone}else{"$root/index.html"}
  $html=Get-Content $page -Raw -Encoding utf8
  $html=$html.Insert($html.IndexOf('<script'),'<script>localStorage.groveAdventure=JSON.stringify({gold:123});window.requestAnimationFrame=()=>0;window.onerror=m=>document.title="FAIL "+m</script><script src="'+$test+'"></script>')
  if($Mobile){
    $html | Set-Content "$tmp/game.html" -Encoding utf8
    Copy-Item "$PSScriptRoot/mobile.html" "$tmp/index.html"
  }else{
    $html | Set-Content "$tmp/index.html" -Encoding utf8
  }
  $dom=& $edge --headless --disable-gpu --no-first-run "--user-data-dir=$tmp/profile" --virtual-time-budget=4500 --dump-dom "$tmp/index.html" | Out-String
  $title=[regex]::Match($dom,'(?s)<title>(.*?)</title>').Groups[1].Value
  if($title -notmatch '^PASS \d+$'){throw "Test failure: $title"}
  $title
} finally {
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
