from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from pathlib import Path
from threading import Thread
from urllib.parse import unquote,urlsplit
from zipfile import ZipFile
import mimetypes
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with ZipFile(root/'EnglishAdventure-V30-Mobile.zip') as bundle:
    assets={key:bundle.read(key) for key in bundle.namelist()}
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        key=unquote(urlsplit(self.path).path)[1:] or 'index.html'
        if key not in assets:return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type','application/javascript' if key.endswith('.js') else mimetypes.guess_type(key)[0] or 'application/octet-stream')
        self.send_header('Content-Length',str(len(assets[key])))
        self.end_headers()
        self.wfile.write(assets[key])

with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page=ctx.new_page()
    page.set_default_timeout(12000)
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.wait_for_function('!!navigator.serviceWorker.controller')
    assert page.evaluate('document.documentElement.scrollWidth<=390')
    ctx.set_offline(True)
    page.reload()
    page.locator('#setup').wait_for()
    assert page.evaluate("fetch('职业与换装图鉴.html').then(r=>r.ok)")
    print('PASS mobile ZIP service worker, offline startup and cached guide')
    browser.close()
    server.shutdown()
