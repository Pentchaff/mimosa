"""Réemploi dans un autre contexte sur petit écran tactile."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    p=b.new_page(viewport={'width':320,'height':750},has_touch=True)
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(Path('index.html').resolve().as_uri())
    run=p.evaluate
    def tap(text):
        p.get_by_text(text,exact=True).first.tap()
        assert run('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
    run("() => {S.sound=false; S.history=[{i:0,day:date(-3),seconds:601,total:3,right:2}]; begin(1)}")
    assert 'Au club de danse' in p.inner_text('main')
    assert 'depuis' not in p.inner_text('main')
    tap('Un indice · ヒント')
    p.fill('#recallDraft','Je danse depuis <deux> ans.')
    tap('Comparer ma phrase')
    assert '<deux>' in p.inner_text('main')
    assert 'Je fais de la danse depuis deux ans.' in p.inner_text('main')
    p.reload()
    p.locator('.hero .btn').first.tap()
    tap('Oui, avec un indice')
    assert run("daily.k===1&&daily.xp===0&&daily.steps[1]==='intro'")
    run('() => {daily.seconds=601;finishDay()}')
    assert run("S.history[1].total===0&&S.history[1].observations.some(o=>o.id==='l0'&&o.help&&o.format==='writeAgain')")
    run("() => {S.history[0].day=date(-7);S.history[1].recalls[0].day=date(-4);begin(2)}")
    assert 'Au bureau' in p.inner_text('main')
    tap('J’ai répondu à voix haute')
    tap('Oui, sans aide')
    run('() => {daily.seconds=601;finishDay();stats()}')
    assert 'Oral · sans aide' in p.inner_text('main')
    assert 'Écrit · avec indice' in p.inner_text('main')
    assert not errors,errors
    b.close()
    print('Réemploi écrit, oral, reprise et bilan à 320 px OK')
