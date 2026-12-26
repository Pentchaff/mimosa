"""Lecture native et repli audio avec Playwright. CHROMIUM facultatif."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--disable-gpu"])
    page = browser.new_page(viewport={"width":320,"height":680}, has_touch=True)
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(Path('docs/jardin/index.html').resolve().as_uri())
    assert page.evaluate("!player")
    tap=lambda: page.locator('#actions button').last.tap()
    mute=page.locator('#sound')
    test=page.locator('#testSound')
    mute.tap()
    page.reload()
    assert mute.get_attribute('aria-pressed')=='false'
    tap()
    assert page.evaluate("!player")
    test.tap()
    page.wait_for_function("player.currentTime > .05 && !player.muted")
    assert 'lancé' in page.locator('#audioStatus').inner_text()
    mute.tap()
    assert page.evaluate("player.paused")
    mute.tap()
    page.reload()
    assert mute.get_attribute('aria-pressed')=='true'
    for stage in range(1,6):
        tap()
        page.wait_for_function("player.ended && player.currentTime>0")
        assert page.evaluate("!player.error && !ctx")
        # Décoder le WAV réellement fourni au lecteur et mesurer le signal.
        peaks=page.evaluate("""async () => {
          const wav=await (await fetch(player.src)).arrayBuffer()
          const ctx2=new OfflineAudioContext(1,48000,24000)
          const buffer=await ctx2.decodeAudioData(wav)
          const data=buffer.getChannelData(0)
          return Array.from({length:Math.ceil(data.length/240)},(_,i)=>
            Math.max(...data.slice(i*240,i*240+240).map(Math.abs)))
        }""")
        assert .05 < max(peaks) < 1
        if stage==3:
            for start in [11,35,59]:
                assert max(peaks[start:start+10])>.1
        if stage==5:
            assert max(peaks[:100])==0 and max(peaks[104:])>.1
    tap()
    mute.tap()
    assert page.evaluate("player.paused")
    page.evaluate("() => {HTMLMediaElement.prototype.play=()=>Promise.reject(Error('test'))}")
    test.tap()
    page.wait_for_function("ctx && ctx.state==='running' && source && source.buffer.duration>.8")
    page.evaluate("window.AudioContext=window.webkitAudioContext=ctx=null")
    test.tap()
    page.wait_for_function("document.querySelector('#audioStatus').textContent.includes('bloquée')")
    assert not errors, errors
    print("WAV natifs, synchronisation, test, silence mémorisé, repli et erreur OK")
    browser.close()
