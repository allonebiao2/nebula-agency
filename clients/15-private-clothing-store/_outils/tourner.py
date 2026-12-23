# -*- coding: utf-8 -*-
"""Planche d'un modèle .glb sous plusieurs angles (une seule page, un seul chargement).
    python tourner.py modele.glb planche.jpg [elevation en degrés]"""
import functools, http.server, sys, threading, io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parents[3]
f = Path(sys.argv[1]).resolve().relative_to(R).as_posix(); el = float(sys.argv[3]) if len(sys.argv) > 3 else 12; PRES = len(sys.argv) > 4
P = """<!doctype html><body style="margin:0;background:#cfcfcf"><script type="importmap">{"imports":{"three":"/monde/socle/vendor/three/three.module.min.js","three/addons/":"/monde/socle/vendor/three/addons/"}}</script><script type="module">
import * as T from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(innerWidth,innerHeight); r.toneMapping=T.NeutralToneMapping; document.body.appendChild(r.domElement);
const s=new T.Scene(); s.background=new T.Color(0xcfcfcf); s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture; s.environmentIntensity=.8; const l=new T.DirectionalLight(0xffffff,1.6); l.position.set(1,2,2); s.add(l);
const c=new T.PerspectiveCamera(28,innerWidth/innerHeight,.001,100);
new GLTFLoader().load('/%s',g=>{const o=g.scene; let tri=0; o.traverse(m=>{if(m.isMesh){tri+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3; if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals(); m.material.metalness=0; m.material.roughness=.7; m.material.side=T.DoubleSide}});
 s.add(o); const b=new T.Box3().setFromObject(o),t=b.getSize(new T.Vector3()),k=b.getCenter(new T.Vector3()),_=0;
 window.r=r; window.voir=(a,e,z=1)=>{const d=t.length()*1.75*z;a*=Math.PI/180;e*=Math.PI/180;c.position.set(k.x+Math.sin(a)*Math.cos(e)*d,k.y+Math.sin(e)*d,k.z+Math.cos(a)*Math.cos(e)*d);c.lookAt(k);r.render(s,c)}; window.info=[t.toArray().map(x=>+x.toFixed(3)),Math.round(tri)];});
</script>""" % f
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/_v": b = P.encode(); self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); pg = n.new_page(viewport={"width": 640, "height": 480})
    pg.on("console", lambda m: print("console:", m.text) if m.type == "error" else None)
    pg.goto(f"http://127.0.0.1:{srv.server_port}/_v"); pg.wait_for_function("window.info", timeout=50000); print(pg.evaluate("window.info"))
    if PRES:      # quatre gros plans en 960 x 720
        pg.set_viewport_size({"width": 960, "height": 720}); pg.evaluate("r.setSize(960,720)"); W = Image.new("RGB", (1920, 1440))
        for i, (az, e) in enumerate([(20, 18), (62, 32), (-62, 32), (200, 25)]):
            pg.evaluate(f"voir({az},{e},.62)"); W.paste(Image.open(io.BytesIO(pg.screenshot())), ((i % 2) * 960, (i // 2) * 720))
        W.save(sys.argv[2], quality=90); n.close(); sys.exit()
    W = Image.new("RGB", (640 * 4, 960))
    for i in range(8):
        pg.evaluate(f"voir({i*45},{el if i%2==0 else el+18})"); W.paste(Image.open(io.BytesIO(pg.screenshot())), ((i % 4) * 640, (i // 4) * 480))
    W.resize((1920, 720)).save(sys.argv[2], quality=88); n.close()
