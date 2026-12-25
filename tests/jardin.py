"""Depuis la racine avec Playwright et Chromium, lancer python3 tests/jardin.py."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--disable-gpu"])
    for width in [320, 375, 390, 430, 768, 1050]:
        reduced = width in [320, 430]
        page = browser.new_page(viewport=dict(width=width, height=790), has_touch=True,
                                reduced_motion="reduce" if reduced else "no-preference")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(3000)
        page.goto(Path("docs/jardin/index.html").resolve().as_uri())
        el = page.locator

        def check():
            assert page.evaluate("""() => {
                const rects = [...document.querySelectorAll('header,nav,.order,figure,.pantry,aside,footer')]
                    .map(node => node.getBoundingClientRect())
                return document.documentElement.scrollWidth <= innerWidth &&
                    rects.every((a,i) => rects.slice(i+1).every(b =>
                        a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)) &&
                    [...document.querySelectorAll('button, strong, p, h1, nav span')].every(n =>
                        n.scrollWidth<=n.clientWidth+1 || n.clientWidth===0)
            }"""), width
            assert not errors, errors

        check()
        assert el("#motion").is_visible() != reduced
        if not reduced:
            assert page.evaluate("document.getAnimations().length > 0")
            el("#motion").tap()
            assert page.evaluate("document.getAnimations().length === 0")
            el("#motion").tap()
        el("#kitchen").tap()
        assert "manque" in el("#hint").inner_text()
        el("#plant").tap()
        assert not el("#ripe").is_visible()
        check()
        el("#kitchen").tap()
        assert el("#whole").is_visible() and not el("#garden").is_visible()
        check()
        el("#addHerb").tap()
        assert "deuxième" in el("#hint").inner_text()
        check()
        el("#cutTomato").tap()
        assert el("#chopped").is_visible()
        check()
        el("#addHerb").tap()
        assert el("#dish").is_visible()
        check()
        el("#actions button").press("Enter")
        assert "Merci" in el("#request").inner_text()
        assert "× 1" in el("#leaves").inner_text()
        check()
        assert el("#reaction").is_visible() and not el("#dish").is_visible()
        assert el("#again").is_visible() != reduced
        if not reduced:
            page.evaluate("document.querySelector('#chefNod').getAnimations()[0].finish()")
            el("#again").tap()
            assert page.evaluate("document.querySelector('#chefNod').getAnimations()[0].playState === 'running'")
            assert "× 1" in el("#leaves").inner_text()
            el("#motion").tap()
            assert not el("#again").is_visible()
        assert el(".happy").evaluate("n=>getComputedStyle(n).opacity") == "1"
        el("#actions button").first.tap()
        assert not el("#reaction").is_visible()
        assert el("#ripe").is_visible()
        page.close()
        print(width, "OK")
    browser.close()
