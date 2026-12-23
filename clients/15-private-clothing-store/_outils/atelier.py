# -*- coding: utf-8 -*-
"""L'atelier : regarder un modèle .glb sous des angles choisis, avec la carte graphique et la lumière du site.
    python atelier.py modele.glb planche.jpg [--argile] [--colonnes 2] [--taille 900x600] az,el,zoom[,x,y,z] …
paire:hue, paire:man ou soulier:<modele> [--hd] [--leger] [--profil : à plat, sous la vraie photo mise au gabarit] à la place du .glb = la paire telle que le site la montre.
az 0 = de profil (extérieur du pied droit, +z vers nous), 90 = la pointe vers nous ; x,y,z = le point regardé."""
import functools, http.server, io, sys, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parents[3]; A = sys.argv[1:]; ARG = "--argile" in A and (A.remove("--argile") or True)
def opt(n, d):
    if n in A: i = A.index(n); v = A[i + 1]; del A[i:i + 2]; return v
    return d
COL = int(opt("--colonnes", 2)); W, H = map(int, opt("--taille", "900x600").split("x")); PAIRE = A[0].split(":")[1] if A[0].startswith(("paire:", "soulier:")) else ""; SOU = "true" if A[0].startswith("soulier:") else "false"; HD = "--hd" in A and (A.remove("--hd") or True); PRO = "--profil" in A and (A.remove("--profil") or True); LEG = "--leger" in A and (A.remove("--leger") or True); f = "" if PAIRE else Path(A[0]).resolve().relative_to(R).as_posix(); VUES = [list(map(float, v.split(","))) for v in A[2:]] or [[0, 8, 1], [180, 8, 1], [40, 30, 1], [90, 55, 1]]
P = """<!doctype html><body style="margin:0;background:#e6e6e4"><script type="importmap">{"imports":{"three":"/monde/socle/vendor/three/three.module.min.js","three/addons/":"/monde/socle/vendor/three/addons/"}}</script><script type="module">
import * as T from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(innerWidth,innerHeight); r.toneMapping=T.NeutralToneMapping; r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap; document.body.appendChild(r.domElement);
const s=new T.Scene(); s.background=new T.Color(0xe6e6e4);
{ const e=new T.Scene(); e.background=new T.Color(.30,.30,.31); const p=(i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}; p(5,7,4,0,6,1);p(3.4,1.6,7,-6,1.5,3);p(2.2,1.2,7,6,1,2.4);p(1.3,6,2.4,0,1,7); s.environment=new T.PMREMGenerator(r).fromScene(e,.02).texture; }
const l=new T.DirectionalLight(0xffffff,1.5); l.castShadow=true; l.shadow.mapSize.set(2048,2048); l.shadow.normalBias=.003; Object.assign(l.shadow.camera,{left:-.7,right:.7,top:.7,bottom:-.7,near:.1,far:6}); s.add(l,l.target);
const c=new T.PerspectiveCamera(20,innerWidth/innerHeight,.01,100);
const PAIRE='%s', charge=%s?async f=>{const q=await (await import('/clients/15-private-clothing-store/site/assets/js/soulier.js')).chargerSoulier(T,r,'/clients/15-private-clothing-store/site/assets/3d/'+PAIRE+'/',{fin:1024,hd:%s}); const m=new T.Mesh(%s?q.leger:q.g,q.m); const s=new T.Group(); s.add(m); f({scene:s});}:PAIRE?async f=>{const q=await (await import('/clients/15-private-clothing-store/site/assets/js/paire.js')).chargerPaire(T,r,'/clients/15-private-clothing-store/site/assets/3d/paire/',{fin:1024}); const m=new T.Mesh(q[PAIRE].g,q[PAIRE].m); if(PAIRE==='man')m.scale.x=-1; const s=new T.Group(); s.add(m); f({scene:s});}:f=>new GLTFLoader().load('/%s',f);
charge(g=>{const o=g.scene; let tri=0; o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;tri+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3; if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals(); if(%s)m.material=new T.MeshStandardMaterial({color:0xb9b9b6,roughness:.62,side:T.DoubleSide}); for(const k of ['map','normalMap','roughnessMap'])if(m.material[k])m.material[k].anisotropy=16;}});
 s.add(o); const b=new T.Box3().setFromObject(o),t=b.getSize(new T.Vector3()),k0=b.getCenter(new T.Vector3());
 window.voir=(a,e,z=1,x,y,w)=>{const k=x===undefined?k0:new T.Vector3(x,y,w||0),d=t.x*1.12/z/2/Math.tan(Math.PI/18)/c.aspect;a*=Math.PI/180;e*=Math.PI/180;const v=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));c.position.copy(k).addScaledVector(v,d);c.lookAt(k); const cote=new T.Vector3(Math.cos(a),0,-Math.sin(a)); l.position.copy(k).addScaledVector(v,1.2).addScaledVector(cote,-.8); l.position.y+=1.6; l.target.position.copy(k); r.render(s,c)}; window.plat=()=>{const a=1700/1600,o=new T.OrthographicCamera(-a/2,a/2,a*innerHeight/innerWidth/2,-a*innerHeight/innerWidth/2,.01,10); const y=(830-480)/1600-.22; o.position.set(0,y,3); o.lookAt(0,y,0); l.position.set(-.8,2.6,1.4); l.target.position.set(0,0,0); r.render(s,o)}; window.info=[t.toArray().map(x=>+x.toFixed(3)),k0.toArray().map(x=>+x.toFixed(3)),Math.round(tri)];});
</script>""" % (PAIRE, SOU, "true" if HD else "false", "true" if LEG else "false", f, "true" if ARG else "false")
class S(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/_v": b = P.encode(); self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(S, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_page(viewport={"width": W, "height": H}); g.on("console", lambda m: print("console:", m.text) if m.type == "error" else None)
    g.goto(f"http://127.0.0.1:{srv.server_port}/_v"); g.wait_for_function("window.info", timeout=20000); print(g.evaluate("window.info"))
    if PRO:      # la même fenêtre pour les deux : x de -50 à 1650, y centré sur 480
        g.evaluate("plat()"); a = Image.open(io.BytesIO(g.screenshot())).convert("RGB"); q = Image.open(Path(__file__).resolve().parents[1] / "_sources" / PAIRE / "profil.png").convert("RGBA"); k = 1700 / W; h2 = H * k / 2; q = q.crop((-100, round(2 * (480 - h2 + 300)), 3300, round(2 * (480 + h2 + 300)))); fd = Image.new("RGBA", q.size, "#e6e6e4"); fd.alpha_composite(q); F = Image.new("RGB", (W, 2 * H)); F.paste(fd.convert("RGB").resize((W, H), Image.LANCZOS), (0, 0)); F.paste(a, (0, H)); F.save(A[1], quality=90); n.close(); raise SystemExit
    F = Image.new("RGB", (W * COL, H * -(-len(VUES) // COL)))
    for i, v in enumerate(VUES): g.evaluate(f"voir({','.join(map(str, v))})"); F.paste(Image.open(io.BytesIO(g.screenshot())), ((i % COL) * W, (i // COL) * H))
    F.save(A[1], quality=90); n.close()
