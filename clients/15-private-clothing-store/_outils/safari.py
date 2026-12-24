# PCS. · le glissement de la fiche dans le moteur de Safari (sans la 3D, qui le fait planter sur ce PC) : python safari.py <dossier des captures>
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    n=p.webkit.launch(); g=n.new_context(**{**p.devices["iPhone 13"],"device_scale_factor":1}).new_page(); g.on("pageerror",lambda e:print("ERR",e)); g.add_init_script("HTMLCanvasElement.prototype.getContext = () => null"); g.goto("http://127.0.0.1:8797/?vite&essai"); g.wait_for_selector("#porte.fini",state="attached",timeout=60000)
    g.locator(".voir[data-fiche='1']").evaluate("e=>e.click()"); g.wait_for_timeout(1800); g.screenshot(path=sys.argv[1]+"/k0.png")
    G="""async ([de,a]) => { const f=document.querySelector('.feuille .tisse'); const env=(t,y)=>{const e=new Event(t,{bubbles:true,cancelable:true}); e.touches=t==='touchend'?[]:[{clientX:190,clientY:y}]; f.dispatchEvent(e); return e.defaultPrevented}; env('touchstart',de); let b=0; for(let i=1;i<=12;i++){ b+=env('touchmove',de+(a-de)*i/12); await new Promise(r=>setTimeout(r,16)); } env('touchend',a); await new Promise(r=>setTimeout(r,1000)); const r=document.querySelector('#photo-vraie img').getBoundingClientRect(); return {bloques:b,s:document.querySelector('.glisse').scrollTop,haut:r.top,bas:r.bottom,H:innerHeight,page:scrollY}; }"""
    print("monte",g.evaluate(G,[600,300])); g.screenshot(path=sys.argv[1]+"/k1.png"); print("descend",g.evaluate(G,[300,640])); n.close()
