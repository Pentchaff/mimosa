"""Parcours en ligne puis hors ligne, avec les fichiers du dépôt sous /mimosa/."""
import os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

class Site(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        self.path=urlsplit(self.path).path.removeprefix('/mimosa')
        if self.path in ('/icon-180.png','/icon-192.png','/icon-512.png','/manifest.webmanifest') and not Path(self.path[1:]).exists():
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b'{}')
            return
        super().do_GET()

with ThreadingHTTPServer(('127.0.0.1',0), Site) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    p=b.new_page(has_touch=True)
    p.set_default_timeout(8000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    url=f'http://127.0.0.1:{server.server_port}/mimosa/'
    p.goto(url)
    for width in (1280,1131,961,921,768,761,760,390,320):
        p.set_viewport_size({'width':width,'height':740})
        assert p.evaluate("""() => document.documentElement.scrollWidth<=innerWidth &&
          [...document.querySelectorAll('nav button')].every(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<=innerWidth)"""),width
    p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    p.context.set_offline(True)
    p.reload()
    garden=p.frame_locator('#gardenFrame')
    p.locator('nav .garden').tap()
    garden.locator('#actions button').last.tap()
    p.locator('#gardenVisit button').tap()
    p.locator('.hero .btn').tap()
    p.evaluate("""() => {Object.assign(daily,{steps:['intro','dictate'],k:1,seconds:42});resumeDay()}""")
    p.locator('textarea').fill('Je suis arrivée')
    p.locator('nav .garden').tap()
    elapsed=p.evaluate('daily.seconds')
    for _ in range(4):
        garden.locator('#actions button').last.tap()
    garden.locator('#unlock').tap()
    assert p.evaluate('daily.seconds')==elapsed
    garden.locator('[data-cmd="lesson"]').first.tap()
    assert p.locator('textarea').input_value()=='Je suis arrivée'
    assert len(p.frames)==2
    p.goto(url+'docs/jardin/')
    p.locator('[data-cmd="lesson"]').first.tap()
    p.frame_locator('#gardenLesson').locator('nav .garden').tap()
    p.locator('#lesson').wait_for(state='hidden')
    assert not errors,errors
    print('Navigation, cache hors ligne, saisie, chrono et retour au potager OK')
    b.close()
    server.shutdown()
