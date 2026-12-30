"""Profil fictif partagé par deux onglets sur la même origine."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    context = browser.new_context(service_workers="block")
    errors = []
    context.on("page", lambda page: page.on("pageerror", lambda e: errors.append(str(e))))
    url = "https://example.test/mimosa/"
    context.route(url, lambda r: r.fulfill(path=Path("index.html"), content_type="text/html"))
    a, b = context.new_page(), context.new_page()
    a.goto(url)
    a.locator(".hero .btn").click()
    b.goto(url)
    b.get_by_text("Lecture seule", exact=True).wait_for()
    a.evaluate("daily.attempts={0:true}; daily.seconds=600; finishDay()")
    b.evaluate("save(); start(1)")
    assert a.evaluate("JSON.parse(localStorage.miho).history?.length") == 1
    assert b.get_by_text("Lecture seule", exact=True).is_visible()
    a.close()
    b.get_by_role("button", name="Reprendre ici").click()
    b.locator(".hero .btn").click()
    b.reload()
    b.locator(".hero .btn").wait_for()
    assert b.evaluate("S.history.length===1 && S.session.i===1 && Object.values(S.days)[0]===16")
    # Un autre client modifie le profil pendant la lecture du fichier.
    b.on("dialog", lambda dialog: dialog.accept())
    # La vue active a elle-même progressé depuis la sélection du fichier.
    b.evaluate("""async () => {
      const old = localStorage.miho
      await restore({text: async () => {
        S.notes[0] = 'modification locale'
        save()
        return old
      }})
    }""")
    assert b.evaluate("JSON.parse(localStorage.miho).notes[0]") == "modification locale"
    b.evaluate("""async () => {
      const old = localStorage.miho
      await restore({text: async () => {
        localStorage.miho = JSON.stringify({...S, notes:{0:'version récente'}})
        return old
      }})
    }""")
    assert b.get_by_text("Lecture seule", exact=True).is_visible()
    assert b.evaluate("JSON.parse(localStorage.miho).notes[0]") == "version récente"
    b.get_by_role("button", name="Reprendre ici").click()
    b.locator(".hero .btn").wait_for()
    assert b.evaluate("S.notes[0]") == "version récente"
    b.evaluate("""() => {
      localStorage.miho = JSON.stringify({...S, notes:{0:'retour'}})
      document.dispatchEvent(new Event('visibilitychange'))
    }""")
    assert b.get_by_text("Lecture seule", exact=True).is_visible()
    assert b.evaluate("JSON.parse(localStorage.miho).notes[0]") == "retour"
    assert not errors, errors
    print("Deux onglets, reprise, bilan unique, XP, import et retour au premier plan OK")
    browser.close()
