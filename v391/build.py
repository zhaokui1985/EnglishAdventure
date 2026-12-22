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
html=html[:first].replace('V39','V39.3')+upgrade_clients(html[first:last],root)+html[last:].replace('V39','V39.3')
html=html.replace('V37 / V39.3','V37 / V39 / V39.1 / V39.2 / V39.3')
assert '打开原卷' not in html and 'function novaFireball(' in html and 'function novaRain(' in html
start=html.index('\nrender()\n\n})()\nif(location.protocol')
html=html[:start]+'\n'+read('panel.js')+'\nrender()\n})()\n</script></html>'
html=html.replace("function render(){","function render(){\n refreshOffline()")
html=html.replace('<main id="app">',read('panel.html')+'<main id="app">')
files['index.html']=html.encode()
files['app.webmanifest']=files['app.webmanifest'].replace(b'V39',b'V39.3')
meta={'version':'V39.3','files':[dict(name=k,size=len(v),hash=sha256(v).hexdigest()) for k,v in files.items()
    if k.endswith(('.html','.webmanifest','.png','.wav'))]}
with ZipFile(root/'EnglishAdventure-V39.3-Mobile.zip','w',ZIP_DEFLATED) as dst:
    for k,v in files.items():dst.writestr(k,v)
    dst.writestr('offline.json',json.dumps(meta,ensure_ascii=False,separators=(',',':')))
    dst.writestr('sw.js',read('sw.js'))
