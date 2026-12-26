"""Depuis la racine, avec Playwright Python et Chromium : python3 tests/reprise.py"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

legacy = dict(done=[4], days={"2025-01-01": 21}, cards={"2": ["2025-01-02", 1]},
              notes={"4": "テスト"}, mistakes=[11], sound=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    for width in (360, 1280):
        page = browser.new_page(viewport=dict(width=width, height=800), service_workers="block")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda route: route.fulfill(path=Path("index.html"), content_type="text/html"))
        page.add_init_script("""{
          const play = HTMLMediaElement.prototype.play
          window.wins = 0
          HTMLMediaElement.prototype.play = function(){
            if(this.src.startsWith('data:audio/mpeg') && this.src === celebrationSound) wins++
            return play.call(this)
          }
        }""")
        page.goto("https://example.test/mimosa/")
        run = page.evaluate
        run("x=>localStorage.miho=JSON.stringify(x)", legacy)
        page.reload()
        assert run("S") == legacy
        run("""() => {
          begin(0)
          Object.assign(S.session,{steps:['intro','dictate'],k:1,seconds:605,attempts:{0:true}})
          save()
        }""")
        page.reload()
        page.locator(".hero .btn").click()
        for n in (4, 3):
            page.locator("textarea").fill(f"Je suis arrivée en France il y a {n}ans et j’y suis encore")
            page.get_by_text("Comparer au modèle", exact=True).click()
            assert page.locator("#feedback .wrong").count() == int(n == 4)
            if n == 4:
                page.get_by_text("Réessayer", exact=True).click()
        assert run("daily.attempts[1]") is False
        page.locator("#feedback .btn").click()
        page.wait_for_function("wins === 1 && bell.currentTime > 0")
        for reloads in range(2):
            assert run("Object.values(S.days).reduce((a,b)=>a+b,0)") == 37
            assert run("S.history.length===1 && !S.session && S.notes[4]==='テスト'")
            assert run("wins") == 1-reloads
            page.reload()
        run("S.sound=false; celebrate()")
        assert run("wins") == 0 and not errors, errors
        page.close()
        print(width, "OK")
    browser.close()
