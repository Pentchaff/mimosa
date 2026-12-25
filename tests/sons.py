"""Exécuter avec Playwright et Chromium depuis la racine."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--disable-gpu"])
    page = browser.new_page(viewport={"width":320,"height":680}, has_touch=True)
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script("""{
      const connect=AudioNode.prototype.connect
      window.events=[]
      const start=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(at,...args){
        events.push([at,this.buffer.duration])
        return start.call(this,at,...args)
      }
      AudioNode.prototype.connect=function(target,...args){
        if(target===this.context.destination){
          if(!window.probe){
            window.probe=this.context.createAnalyser()
            probe.fftSize=4096
            connect.call(probe,target)
          }
          return connect.call(this,probe)
        }
        return connect.call(this,target,...args)
      }
    }""")
    page.goto(Path('docs/jardin/index.html').resolve().as_uri())
    assert page.evaluate("events.length===0")
    tap=lambda: page.locator('#actions button').last.tap()
    mute=page.locator('#sound')
    mute.tap()
    page.reload()
    assert mute.get_attribute('aria-pressed')=='false'
    tap()
    assert page.evaluate("events.length===0")
    mute.tap()
    def audible():
        page.wait_for_function("""() => {
          const a=new Float32Array(probe.fftSize)
          probe.getFloatTimeDomainData(a)
          return Math.max(...a)>.002
        }""", polling=10)
    audible()
    page.reload()
    assert mute.get_attribute('aria-pressed')=='true'
    for count in [3,2,3,2,1]:
        page.evaluate("events.length=0")
        tap()
        events=page.evaluate("events")
        assert len(events)==count, events
        if count==3 and events[0][1]==events[2][1]:
            assert abs(events[2][0]-events[0][0]-.48)<.002
        audible()
        page.wait_for_function("sources.size===0")
    tap()  # Revoir Marcel
    mute.tap()
    page.wait_for_function("sources.size===0")
    page.wait_for_timeout(1250)
    assert page.evaluate("""() => {
        const a=new Float32Array(probe.fftSize)
        probe.getFloatTimeDomainData(a)
        return Math.max(...a)===0
    }""")
    assert not errors, errors
    print("Signal audio des cinq étapes, trois coupes, silence mémorisé et annulation du rappel OK")
    browser.close()
