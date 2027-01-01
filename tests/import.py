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
    context = browser.new_context()
    page = context.new_page()
    page.set_default_timeout(20000)
    run = page.evaluate
    dialogs = []
    cancel = False
    page.on('dialog', lambda d: dialogs.append(d.message) or (d.dismiss() if cancel else d.accept()))
    page.goto(f'http://127.0.0.1:{server.server_port}/index.html')
    page.locator('.hero .btn').first.wait_for()
    page.wait_for_function('!!navigator.serviceWorker.controller')
    page.clock.set_fixed_time("2026-05-10T12:00:00Z")
    page.context.set_offline(True)
    run('settings()')

    def download_backup():
        requests = []
        def record(request):
            if request.url.startswith(('http:', 'https:')):
                requests.append(request.url)
        page.on('request', record)
        with page.expect_download() as download:
            page.get_by_role('button', name='Exporter').click()
        data = json.loads(download.value.path().read_text())
        page.remove_listener('request', record)
        assert not requests, requests
        return data

    assert download_backup()['garden'] is None
    page.context.set_offline(False)
    page.add_script_tag(url='./docs/jardin/potager.js')
    run("""async () => {
      const request = indexedDB.open('mimosa.potager', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('jeu')
      await new Promise((resolve,reject) => {
        request.onerror = reject
        request.onsuccess = () => {
          const tx = request.result.transaction('jeu','readwrite')
          const t=Date.now(), garden=potager.fresh(t)
          garden.plots[0]={crop:0,start:t,ready:t+60000}
          garden.study={cursor:1,balance:2,partial:{}}
          garden.deliveries=[20260509]
          garden.book[5]=1
          garden.plate=5
          garden.coins=15
          localStorage.setItem('mimosa.jardin.son','off')
          tx.objectStore('jeu').put(potager.validate(garden),'garden')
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
    assert snapshot()[2]["study"] == dict(cursor=0,balance=2,partial={})
    run("""() => {
      S.sound=false
      S.history=[{i:0,day:date(-3),seconds:601,total:3,right:2,
        observations:[{day:date(-3),format:'ear',skill:'hear',id:'w0',help:false,first:false,last:true}]}]
      begin(1)
      advance()
      settings()
    }""")
    profile, _, garden = snapshot()
    assert profile['session']['recalls'] and profile['session']['k'] > 0
    exported = download_backup()
    assert exported == dict(version=1, profile=profile, garden=garden, gardenSound='off')
    # Une écriture déjà en file modifie le jardin et les XP pendant le clic.
    run("""async () => {
      const req=indexedDB.open('mimosa.potager')
      await new Promise((resolve,reject)=>{
        req.onerror=reject
        req.onsuccess=()=>{
          const db=req.result
          document.querySelector('[onclick="backup()"]').addEventListener('click',()=>{
            const store=db.transaction('jeu','readwrite').objectStore('jeu')
            const read=store.get('garden')
            read.onsuccess=()=>{
              const next=read.result
              next.coins=20
              next.rev++
              store.put(next,'garden')
              gain(3)
            }
            db.close()
          },{once:true,capture:true})
          resolve()
        }
      })
    }""")
    changed = download_backup()
    current, _, updated = snapshot()
    assert current['days'] != profile['days'] and updated['coins'] == 20
    assert changed == dict(version=1, profile=current, garden=updated, gardenSound='off')
    invalid = json.loads(json.dumps(exported))
    invalid["garden"]["stock"][0] = -1
    before = snapshot()
    upload(invalid)
    expect(page.locator("#msg")).to_contain_text("jardin", timeout=2000)
    assert snapshot() == before and len(dialogs) == 1
    # Annuler puis rouvrir la même séance, sans perdre les tentatives.
    cancel = True
    upload(exported)
    expect(page.locator('#msg')).to_contain_text("annulé")
    assert snapshot() == before and 'en pause' in dialogs[-1] and 'du fichier' in dialogs[-1]
    assert run('resumeDay();daily.k') == before[0]['session']['k']
    run('settings()')
    before = snapshot()
    cancel = False
    # Quota après création du journal et abandon après les écritures locales.
    for fault in [
        """const set=Storage.prototype.setItem
           Storage.prototype.setItem=function(k,v){
             if(k==='miho'&&v!==this.miho)throw new DOMException('quota','QuotaExceededError')
             return set.call(this,k,v)
           }""",
        """const put=IDBObjectStore.prototype.put
           IDBObjectStore.prototype.put=function(v,k){
             if(k==='garden')throw Error('interruption')
             return put.call(this,v,k)
           }"""
    ]:
        run('() => {'+fault+'}')
        upload(exported)
        expect(page.locator('#msg')).to_contain_text('Import impossible')
        assert snapshot() == before
        page.reload()
        page.locator('.hero .btn').first.wait_for()
        assert snapshot() == before
    # Arrêt brutal avant la validation de la transaction du jardin.
    run("""() => {
      localStorage['mimosa.restore']=JSON.stringify({id:'aborted',profile:localStorage.miho,sound:'off'})
      localStorage.miho='{}'
      localStorage['mimosa.jardin.son']='on'
    }""")
    page.reload()
    page.locator('.hero .btn').first.wait_for()
    assert snapshot() == before and run("localStorage['mimosa.jardin.son']") == 'off'
    dialogs.clear()
    upload(exported)
    page.locator('.hero .btn').first.wait_for()
    page.reload()
    page.locator('.hero .btn').first.wait_for()
    assert len(dialogs) == 1 and not run('S.session') and run('S.notes') == legacy['notes']
    assert run('S.sound') is False
    restored, _, kept = snapshot()
    assert restored["days"] == profile["days"] and restored["cards"] == profile["cards"]
    assert kept == dict(garden, rev=updated['rev']+1, study=dict(cursor=1,balance=2,partial={}))
    assert snapshot()[2]["coins"] == 15
    run('settings()')
    # Nouveau téléphone, puis réimport sans gain supplémentaire.
    run("""async () => {
      localStorage.clear()
      await new Promise((resolve,reject)=>{
        const req=indexedDB.open('mimosa.potager')
        req.onsuccess=()=>{
          const tx=req.result.transaction('jeu','readwrite')
          tx.objectStore('jeu').clear()
          tx.oncomplete=resolve.bind(null,true)
          tx.onabort=reject
        }
      })
    }""")
    page.reload()
    page.locator('.hero .btn').first.wait_for()
    for _ in range(2):
        upload(exported)
        page.locator('.hero .btn').first.wait_for()
        url = page.url
        page.close()
        page = context.new_page()
        run = page.evaluate
        page.on('dialog', lambda d: dialogs.append(d.message) or d.accept())
        page.clock.set_fixed_time("2026-05-10T12:00:00Z")
        page.goto(url)
        page.locator('.hero .btn').first.wait_for()
        restored, _, actual = snapshot()
        assert restored == {k:v for k,v in profile.items() if k!='session'}
        assert actual == dict(garden,rev=actual['rev'],study=dict(cursor=1,balance=2,partial={}))
        assert run("localStorage['mimosa.jardin.son']") == 'off'
    dialogs.clear()
    run('settings()')
    before = snapshot()
    unexpected = []
    page.on('download', lambda d: unexpected.append(d.suggested_filename))
    run("() => {indexedDB.open=()=>{throw new DOMException('Denied','SecurityError')}}")
    page.get_by_role('button', name='Exporter').click()
    expect(page.locator('#msg')).to_contain_text('Export impossible')
    assert not unexpected
    upload(exported)
    expect(page.locator('#msg')).to_contain_text('Import impossible')
    assert run('[S,localStorage.miho]') == before[:2]
    dialogs.clear()
    page.goto(Path('index.html').resolve().as_uri())
    page.locator('.hero .btn').first.wait_for()
    upload(legacy)
    page.locator('.hero .btn').first.wait_for()
    assert len(dialogs) == 1 and run('S.days') == legacy['days']
    browser.close()
    server.shutdown()
    print('Refus, XP après rechargement et restauration hors ligne OK')
