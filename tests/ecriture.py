"""Vérifie les modes de production écrite sans modifier de vrai profil."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    p = b.new_page(viewport=dict(width=320,height=730),has_touch=True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(6000)
    p.goto(Path('index.html').resolve().as_uri())
    def begin():
        p.evaluate("""() => {
          begin(0)
          Object.assign(daily,{steps:['intro','dictate'], k:1, seconds:605, attempts:{0:true}})
          resumeDay()
        }""")
    def tap(text):
        p.get_by_text(text,exact=True).tap()
    def answer(text):
        p.locator('#sentenceInput').fill(text)
        tap('Comparer au modèle')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors, errors
    begin()
    tap('Dictée')
    answer('Je vis en France depuis trois ans.')
    assert p.locator('#feedback .wrong').count()==1
    tap('Réessayer')
    assert p.locator('#writingModes [aria-pressed=true]').inner_text()=='Dictée'
    answer(p.evaluate('d.f'))
    tap('Continuer')
    assert p.evaluate("S.history[0].writing.first.kind==='retry' && S.history[0].writing.last.kind==='model'")
    begin()
    answer('Je suis arrivée en France il y a 3ans et j’y suis encore')
    assert '3 ans' in p.locator('#feedback').inner_text()
    tap('Continuer')
    assert p.evaluate('S.history[1].right===2')
    begin()
    answer('Cela fait trois ans que je réside en France.')
    tap('Même sens')
    assert p.evaluate('S.history[2].compared && S.history[2].total===1 && S.history[2].right===1 && !S.mistakes.length')
    assert not errors, errors
    b.close()
    print('Dictée, expression, bilan sans pénalité et écran 320 px OK')
