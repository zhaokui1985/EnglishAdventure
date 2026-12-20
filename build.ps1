param([string]$Output=(Join-Path $PSScriptRoot 'Adventure-V18.html'))
$ErrorActionPreference='Stop'
$html=Get-Content "$PSScriptRoot/index.html" -Raw -Encoding utf8
$css=Get-Content "$PSScriptRoot/src/game.css" -Raw -Encoding utf8
$html=$html.Replace('<link rel="stylesheet" href="src/game.css">',"<style>$css</style>")
$art=[ordered]@{}
Get-ChildItem "$PSScriptRoot/assets/*.png" | Sort-Object Name | ForEach-Object {
 $art[$_.BaseName]='data:image/png;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName))
}
foreach($tag in [regex]::Matches($html,'<script src="src/([a-z0-9-]+)\.js"></script>')){
 $name=$tag.Groups[1].Value
 $js=Get-Content "$PSScriptRoot/src/$name.js" -Raw -Encoding utf8
 if($name -eq 'game'){
  $js=$js.Replace("image.src='assets/'+name+'.png'","image.src=embeddedArt[name]")
  $js="const embeddedArt="+($art|ConvertTo-Json -Compress)+";`n"+$js
 }
 if($js -match '</script>'){throw "Embedded script terminator: $name"}
 $html=$html.Replace($tag.Value,"<script>`n$js`n</script>")
}
if($html -match '<script src='){throw 'Some JS was not bundled.'}
Set-Content -LiteralPath $Output -Value $html -Encoding utf8
