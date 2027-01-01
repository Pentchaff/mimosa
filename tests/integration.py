"""Leçon quotidienne et potager sur une même origine, avec un profil fictif."""
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

def serve(route):
    path = Path(urlsplit(route.request.url).path.removeprefix('/mimosa/'))
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-gpu'])
    page = browser.new_page(viewport=dict(width=320, height=730), service_workers='block')
    page.route('**/*', serve)
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: print(e) or errors.append(str(e)))
    page.goto('https://example.test/mimosa/docs/jardin/index.html')
    def click(cmd):
        page.locator(f'[data-cmd="{cmd}"]').first.click()
    def check(text):
        page.get_by_text(text, exact=True).filter(visible=True).first.wait_for()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors, errors
    for i in range(5):
        page.locator('#actions button').last.click()
    page.locator('#unlock').click()
    click('bed:0')
    click('sow:1')
    click('lesson')
    frame = page.frames[-1]
    frame.locator('#clock').wait_for()
    frame.evaluate("""() => {
        Object.assign(daily,{steps:['intro','dictate'],k:1,seconds:605,attempts:{0:true}})
        save()
        resumeDay()
    }""")
    check('1 récompense')
    frame.locator('textarea').fill('Je suis arrivée hier.')
    frame.get_by_text('Comparer au modèle', exact=True).click()
    check('2 récompenses')
    page.locator('#backGarden').click()
    click('water:0')
    check('Récolter × 2')
    page.reload()
    check('1 récompense')
    click('lesson')
    frame = page.frames[-1]
    frame.locator('textarea').fill('Je suis arrivée en France il y a 3 ans et j’y suis encore')
    frame.get_by_text('Comparer au modèle', exact=True).click()
    frame.locator('#feedback .btn').click()
    frame.wait_for_function('S.history.length===1 && !S.session')
    before = page.evaluate('localStorage.miho')
    page.locator('#backGarden').click()
    check('1 récompense')
    click('claim:4')
    check('0 récompense')
    page.reload()
    check('0 récompense')
    assert page.evaluate('localStorage.miho') == before
    print('Séance, erreur, reprise, bilan, radis et graine OK')
    # Le même jardin suit un ancien bilan plus court, puis un plus long.
    page.on('dialog', lambda d: d.accept())
    for count, balance in [(5,0),(1,1),(8,2)]:
        click('lesson')
        frame = page.frames[-1]
        frame.locator('#clock').wait_for()
        frame.evaluate('''async count => {
          settings()
          const profile={...S,history:Array(count).fill(S.history[0])}
          delete profile.session
          await restore(new Blob([JSON.stringify(profile)]))
        }''', count)
        frame.locator('.hero .btn').first.wait_for()
        frame.evaluate('begin(0);daily.attempts={0:true};save()')
        check(str(balance+1)+' récompense'+('s' if balance else ''))
        page.reload()
        check(str(balance+1)+' récompense'+('s' if balance else ''))
        click('lesson')
        frame = page.frames[-1]
        frame.locator('#clock').wait_for()
        frame.evaluate('daily.seconds=605;finishDay()')
        page.locator('#backGarden').click()
        page.reload()
        check(str(balance+1)+' récompense'+('s' if balance else ''))
    browser.close()
