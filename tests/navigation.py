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
        if self.path in ('/', '/index.html'):
            # Réordonner les actions avant le rendu, même si le profil est ouvert en différé.
            html=Path('index.html').read_text()
            hero='<section class="hero">'
            assert hero in html
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.end_headers()
            self.wfile.write(html.replace(hero,hero+'<button class="btn" onclick="plan()">Parcours</button>').encode())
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
    p.locator('nav .garden').wait_for()
    for width in (1280,1131,961,921,768,761,760,390,320):
        p.set_viewport_size({'width':width,'height':740})
        p.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))")
        assert p.evaluate("""() => document.documentElement.scrollWidth<=innerWidth &&
          [...document.querySelectorAll('nav button')].every(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<=innerWidth)"""),width
    p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    p.context.set_offline(True)
    p.reload()
    garden=p.frame_locator('#gardenFrame')
    p.locator('nav .garden').tap()
    garden.locator('#actions button').last.tap()
    p.locator('#gardenVisit button').tap()
    p.locator('nav .garden').tap()
    for _ in range(4):
        garden.locator('#actions button').last.tap()
    garden.locator('#unlock').tap()
    garden.locator('[data-cmd="lesson"]').first.tap()
    p.locator("#clock").wait_for()
    p.evaluate("""() => {Object.assign(daily,{steps:["intro","dictate"],k:1,seconds:605});resumeDay()}""")
    p.locator("textarea").fill("Je suis arrivée")
    p.locator("nav .garden").tap()
    elapsed=p.evaluate("daily.seconds")
    p.wait_for_timeout(1200)
    assert p.evaluate('daily.seconds')==elapsed
    garden.locator('[data-cmd="lesson"]').first.tap()
    assert p.locator('textarea').input_value()=='Je suis arrivée'
    assert len(p.frames)==2
    p.reload()
    p.locator('nav .garden').tap()
    garden.locator('[data-cmd="lesson"]').first.tap()
    p.locator('textarea').wait_for()
    assert p.evaluate('daily.i')==0
    p.goto(url+'docs/jardin/')
    p.locator('[data-cmd="lesson"]').first.tap()
    frame=p.frame_locator('#gardenLesson')
    frame.locator('textarea').fill('Je suis arrivée hier.')
    frame.locator('nav .garden').tap()
    p.locator('#lesson').wait_for(state='hidden')
    elapsed=p.frames[-1].evaluate('daily.seconds')
    p.wait_for_timeout(1200)
    assert p.frames[-1].evaluate('daily.seconds')==elapsed
    p.locator('[data-cmd="lesson"]').first.tap()
    assert frame.locator('textarea').input_value()=='Je suis arrivée hier.'
    frame.get_by_text('Comparer au modèle',exact=True).tap()
    p.locator('#earned').get_by_text('1 récompense',exact=True).wait_for()
    frame.locator('#feedback .btn').tap()
    p.frames[-1].wait_for_function('S.history.length===1 && !S.session')
    p.locator('#backGarden').tap()
    p.locator('#lesson').wait_for(state='hidden')
    p.reload()
    p.get_by_text('1 récompense',exact=True).first.wait_for()
    p.locator('[data-cmd="lesson"]').first.tap()
    frame.locator('#clock').wait_for()
    assert p.frames[-1].evaluate('daily.i')==1
    p.frames[-1].evaluate('studio()')
    frame.locator('#oral').tap()
    frame.locator('nav .garden').tap()
    p.locator('#lesson').wait_for(state='hidden')
    remaining=frame.locator('#oral').get_attribute('data-time')
    p.wait_for_timeout(1200)
    assert frame.locator('#oral').get_attribute('data-time')==remaining
    p.locator('.tabs [data-cmd="garden"]').tap()
    p.locator('[data-cmd="lesson"]').first.tap()
    p.frames[-1].wait_for_function('t=>+document.getElementById("oral").dataset.time < +t',arg=remaining)
    frame.locator('nav .garden').tap()
    p.locator('#lesson').wait_for(state='hidden')
    assert not errors,errors
    print('Navigation hors ligne, saisie, chrono et récompense unique OK')
    b.close()
    server.shutdown()
