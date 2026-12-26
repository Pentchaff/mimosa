"""Parcours tactile des huit jours de la terrasse, depuis la racine."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-gpu'])
    page = b.new_page(viewport=dict(width=int(os.getenv('WIDTH','320')),height=760),has_touch=True)
    page.set_default_timeout(3500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def tap(cmd):
        page.locator(f'[data-cmd="{cmd}"]').first.tap()
    def fit():
        assert not errors, errors
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.clock.set_fixed_time('2026-12-01T10:00:00Z')
    page.goto(Path('docs/jardin/index.html').resolve().as_uri())
    for _ in range(5):
        page.locator('#actions button').last.tap()
    page.locator('#unlock').tap()
    for k,dish in enumerate([5,1,7,6,0,2,3,4]):
        page.clock.set_fixed_time(f'2026-12-0{k+1}T10:00:00Z')
        page.reload()
        tap('story')
        fit()
        for _ in range(4):
            help_button = page.locator('[data-cmd^="help:"]').first
            if not help_button.count():
                break
            cmd = help_button.get_attribute('data-cmd')
            tap(cmd)
            tap(cmd.replace('help','answer'))
            page.locator('.letter').wait_for()
        tap('recipe:'+str(dish))
        tap('cook')
        scene = page.locator('.cooking')
        scene.wait_for()
        fit()
        before = page.locator('.bar').inner_text()
        tap('watchCook')
        assert scene.evaluate('''svg => {
          const animations = svg.getAnimations({subtree:true})
          if(!animations.some(a=>a.animationName==='kitchenIn'))return false
          animations.forEach(a=>a.finish())
          return getComputedStyle(svg.querySelector('.finishedMeal')).opacity==='1' &&
            getComputedStyle(svg.querySelector('.prepScene')).opacity==='0'
        }''')
        if not k:
            page.emulate_media(reduced_motion='reduce')
            assert not page.locator('.watchCook').is_visible()
            assert scene.evaluate("svg=>getComputedStyle(svg.querySelector('.finishedMeal')).opacity==='1'")
            page.emulate_media(reduced_motion='no-preference')
            page.locator('#motion').tap()
            assert not page.locator('.watchCook').is_visible()
            page.locator('#motion').tap()
        assert before == page.locator('.bar').inner_text()
        tap('deliver')
        page.locator('.keepsake').wait_for()
        assert page.locator('#giftMeal').get_attribute('href')=='#meal'+str(dish)
        fit()
        page.reload()
        tap('album')
        assert page.locator('[data-cmd^="memory:"]').count()==k+1
        tap('memory:'+str(k))
        page.locator('summary').tap()
        fit()
        tap('garden')
        assert not page.locator('[data-cmd="story"]').count()
    page.get_by_text('La terrasse est ouverte !').wait_for()
    page.get_by_text('40 pièces',exact=True).wait_for()
    print('Terrasse, album et reprise OK',page.viewport_size)
    b.close()
