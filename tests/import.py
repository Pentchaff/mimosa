"""Import depuis les réglages, uniquement avec des données fictives."""
import json
import os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect

legacy = dict(done=[4], days={"2025-01-01": 21}, cards={"2": ["2025-01-02", 1]},
              notes={"4": "テスト"}, mistakes=[11])

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(args=['--disable-gpu'], executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page()
    page.set_default_timeout(20000)
    run = page.evaluate
    dialogs = []
    page.on('dialog', lambda d: dialogs.append(d.message) or d.accept())
    page.goto(f'http://127.0.0.1:{server.server_port}/index.html')
    page.locator('.hero .btn').first.wait_for()
    page.wait_for_function('!!navigator.serviceWorker.controller')
    page.add_script_tag(url='./docs/jardin/potager.js')
    run("""async () => {
      const request = indexedDB.open('mimosa.potager', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('jeu')
      await new Promise((resolve,reject) => {
        request.onerror = reject
        request.onsuccess = () => {
          const tx = request.result.transaction('jeu','readwrite')
          tx.objectStore('jeu').put(potager.fresh(Date.now()),'garden')
          tx.oncomplete = () => resolve()
          tx.onabort = reject
        }
      })
      gain(10)
    }""")

    def upload(data):
        run('settings()')
        page.locator('input[type=file]').set_input_files(dict(
            name='test.json', mimeType='application/json',
            buffer=(data if isinstance(data,str) else json.dumps(data)).encode()))

    def snapshot():
        return run("""async () => {
          const req = indexedDB.open('mimosa.potager')
          const garden = await new Promise((resolve,reject) => {
            req.onerror = reject
            req.onsuccess = () => {
              const read = req.result.transaction('jeu').objectStore('jeu').get('garden')
              read.onsuccess = () => resolve(read.result)
              read.onerror = reject
            }
          })
          return [S,localStorage.miho,garden]
        }""")

    page.context.set_offline(True)
    page.reload()
    page.locator('.hero .btn').first.wait_for()
    for data, reason in [
        (dict(legacy, days=[]), 'XP'),
        ('{', 'JSON'),
        (dict(legacy, cards={'1': ['2025-01-01', 6]}), 'palier'),
        (dict(legacy, notes=[]), 'Notes'),
        (dict(legacy, schema=99), 'Version'),
        (dict(legacy, cards={'200': ['2025-01-01', 0]}), 'Carte inconnue'),
        (dict(legacy, history=[dict(day='2026-01-01', i=1, seconds=12, right=3, total=2)]), 'score'),
    ]:
        before = snapshot()
        upload(data)
        expect(page.locator('#msg')).to_contain_text(reason)
        assert not dialogs and snapshot() == before
        xp = run('S.days[day()]')
        run('gain(3)')
        page.reload()
        page.locator('.hero .btn').first.wait_for()
        assert run('S.days[day()]') == xp + 3 and snapshot()[2] == before[2]

    upload(legacy)
    page.locator('.hero .btn').first.wait_for()
    assert run('S.sound') is True
    page.reload()
    page.locator('.hero .btn').first.wait_for()
    assert len(dialogs) == 1 and run('S.days') == legacy['days']
    assert snapshot()[2] == before[2]
    run('S.sound=false;begin(0)')
    with page.expect_download() as download:
        run('backup()')
    upload(json.loads(download.value.path().read_text()))
    page.locator('.hero .btn').first.wait_for()
    page.reload()
    page.locator('.hero .btn').first.wait_for()
    assert len(dialogs) == 2 and not run('S.session') and run('S.notes') == legacy['notes']
    assert run('S.sound') is False
    page.goto(Path('index.html').resolve().as_uri())
    page.locator('.hero .btn').first.wait_for()
    upload(legacy)
    page.locator('.hero .btn').first.wait_for()
    assert len(dialogs) == 3 and run('S.days') == legacy['days']
    browser.close()
    server.shutdown()
    print('Refus, XP après rechargement et restauration hors ligne OK')
