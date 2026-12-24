"""Package the mobile site. The worker stays identical across content releases."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
import json
from v393 import upgrade_clients

here=Path(__file__).resolve().parent
root=here.parent
def read(name):return (here/name).read_text(encoding='utf8')
with ZipFile(root/'EnglishAdventure-V39-Mobile.zip') as source:
    files={name:source.read(name) for name in source.namelist() if name!='sw.js' and not name.lower().endswith('.pdf')}
html=files['index.html'].decode().replace('\r\n','\n')
first=html.index('const clients=')
last=html.index('const user=id=>',first)
version='V52'
html=html[:first].replace('V39',version)+upgrade_clients(html[first:last],root)+html[last:].replace('V39',version)
html=html.replace('V37 / '+version,'V37 / V39 / V39.1–V39.6 / '+version)
assert '打开原卷' not in html and 'function novaFireball(' in html and 'function novaRain(' in html
start=html.index('\nrender()\n\n})()\nif(location.protocol')
html=html[:start]+'\n'+read('panel.js')+'\nrender()\n})()\n</script></html>'
html=html.replace("function render(){","function render(){\n refreshOffline()")
html=html.replace('<main id="app">',read('panel.html')+'<main id="app">')
html=html.replace('<title>', '<link rel="apple-touch-icon" sizes="180x180" href="./hero-180.png"><link rel="icon" type="image/png" sizes="192x192" href="./hero-192.png"><title>',1)
from setup44 import fix_setup
from release45 import release
from release46 import guided
from release47 import upgrade47
from release48 import upgrade48
from release49 import upgrade49
from release50 import upgrade50
from release51 import upgrade51
from release52 import upgrade52
for step in (fix_setup,release,guided,upgrade47,upgrade48,upgrade49,upgrade50,upgrade51,upgrade52):
    html=step(html)
files['index.html']=html.encode()
guide='职业与换装图鉴.html'
files[guide]=files[guide].decode().replace('花费金币提升单个技能','花费学习积分提升单个技能（家长可设置每级积分）').encode()
(root/f'Adventure-{version}.html').write_bytes(files['index.html'])
for size in (180,192):
    name=f'hero-{size}.png'
    files[name]=(root/'assets'/name).read_bytes()
files['icon.png']=(root/'phone/icon.png').read_bytes()
manifest=json.loads(files['app.webmanifest'])
manifest['name']='英语创世大陆 '+version
manifest['icons']=[{'src':name,'sizes':f'{size}x{size}','type':'image/png'} for name,size in [('hero-192.png',192),('icon.png',512)]]
files['app.webmanifest']=json.dumps(manifest,ensure_ascii=False).encode()
meta={'version':version,'files':[dict(name=k,size=len(v),hash=sha256(v).hexdigest()) for k,v in files.items()
    if k.endswith(('.html','.webmanifest','.png','.wav'))]}
with ZipFile(root/f'EnglishAdventure-{version}-Mobile.zip','w',ZIP_DEFLATED) as dst:
    for k,v in files.items():dst.writestr(k,v)
    dst.writestr('offline.json',json.dumps(meta,ensure_ascii=False,separators=(',',':')))
    dst.writestr('sw.js',read('sw.js'))
