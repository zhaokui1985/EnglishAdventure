from pathlib import Path
import json,urllib.request,urllib.parse,re,io,concurrent.futures
from PIL import Image
p=Path(__file__).parent
for name,url in [
 ('fluent-tree.tmp','https://api.github.com/repos/microsoft/fluentui-emoji/git/trees/main?recursive=1'),
 ('emoji.tmp','https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-annotations-full/annotations/en/annotations.json')]:
    if not (p/name).exists():urllib.request.urlretrieve(url,p/name)
def norm(v):return re.sub('[^a-z0-9]','',v.lower())
tree={norm(x['path'].split('/')[1]):x['path'] for x in json.loads((p/'fluent-tree.tmp').read_bytes())['tree'] if '/3D/' in x['path']}
names=json.loads((p/'emoji.tmp').read_bytes())['annotations']['annotations']
items=json.JSONDecoder().raw_decode((p.parent/'Adventure-V44.2.html').read_text('utf8').split('const clients=')[1])[0]['catalog']
folder=p/'icons45'
folder.mkdir(exist_ok=True)
def fetch(icon):
    key=icon.replace('\ufe0f','')
    name=norm(names.get(key,names.get(icon,{'tts':['?']}))['tts'][0])
    name={'pawprints':'otter','fish':'seal','testtube':'alembic'}.get(name,name)
    out=folder/(str(ord(key[0]))+'.webp')
    if out.exists():return
    if not name in tree:print(icon,name);return
    for server in ['https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/','https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/']:
        try:
            raw=urllib.request.urlopen(server+urllib.parse.quote(tree[name]),timeout=15).read()
            im=Image.open(io.BytesIO(raw)).convert('RGBA')
            im.thumbnail((144,144),Image.Resampling.LANCZOS)
            im.save(out,quality=90)
            return
        except Exception as e:err=str(e)
    print(icon,name,err)
with concurrent.futures.ThreadPoolExecutor(10) as pool:list(pool.map(fetch,set(x[0] for x in items)))
