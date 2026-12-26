"""Scénarios mobiles, historique fictif et séparation des compétences."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    p=b.new_page(viewport={'width':320,'height':750},has_touch=True)
    p.set_default_timeout(5000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(Path('index.html').resolve().as_uri())
    run=p.evaluate
    def tap(text):
        p.get_by_text(text,exact=True).first.tap()
    def fits():
        assert run('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
    def start(steps):
        run("""steps=>{begin(0);Object.assign(daily,{steps,k:0,seconds:610});resumeDay()}""",steps)
    run('S.readPairs=false;S.sound=false;stats()')
    assert p.get_by_text('Pas encore observé',exact=True).count()==4
    start(['pairs','ear0','type0','listen','dictate','talk'])
    for n in range(5):
        for button in p.locator(f'.pairs [data-k="{n}"]').all():
            button.tap()
    assert run("Object.values(daily.observations).length===5 && Object.values(daily.observations).every(o=>o.skill==='read')")
    tap('Continuer')
    tap('Afficher le mot')
    tap(run('W[0][1]'))
    tap('Continuer')
    p.locator('form input').fill('depuis')
    tap('Vérifier')
    tap('Continuer')
    p.locator('summary').filter(has_text='Sans audio').tap()
    run('check(true)')
    tap('Continuer')
    p.locator('textarea').fill('J’habite ici pendant trois ans.')
    tap('Comparer au modèle')
    p.reload()
    p.locator('.hero .btn').tap()
    p.locator('textarea').fill('J’habite ici depuis trois ans.')
    tap('Comparer au modèle')
    tap('Continuer')
    fits()
    p.locator('summary').filter(has_text='Comparer et répéter').tap()
    assert not p.locator('#soloOral').count()
    tap('Avec de l’aide')
    obs=run('S.history[0].observations')
    def event(name):
        return next(o for o in obs if o['format']==name)
    assert len(obs)==10 and event('ear')['help'] and event('listen')['help']
    assert not event('type')['help'] and event('talk')['help']
    assert not event('free')['first'] and event('free')['last'] and event('free')['correctedWithHelp']
    run('stats()')
    p.locator('.abilities summary').filter(has_text='Écrire').tap()
    fits()
    assert 'après correction' in p.locator('.abilities').inner_text()
    for score,n in [(2,2),(8,4),(10,5)]:
        run("""score=>{S.history=[{day:day(),i:0,total:10,right:score,seconds:610,
          observations:Array.from({length:10},(_,i)=>({day:day(),format:'ear',skill:'hear',id:'w'+i,help:false,first:i<score,last:i<score}))}]}""",score)
        start(['ear1','talk'])
        assert p.locator('.opt').count()==n
        assert run("guidance('type')==='discover'")
        fits()
    start(['talk'])
    tap('Passer sans évaluer')
    assert run('S.history.at(-1).observations.length===0')
    print('Compétences, aide, correction, reprise, oral et profils 320 px OK')
    b.close()
