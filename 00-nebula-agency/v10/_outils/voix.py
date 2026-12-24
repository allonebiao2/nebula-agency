# -*- coding: utf-8 -*-
"""La voix de la conseillère : une phrase de conseil/savoir.py = un clip site/assets/voix/<cle>.mp3
   python voix.py alimata [--voir]     la voix voulue par Mongazi (ElevenLabs v4 par WaveSpeed, 0,06 $ les 1 000 caractères : tout ≈ 1,3 $)
   python voix.py agathe               la voix française de Deepgram, sur le crédit offert (toutes les phrases ≈ 0,7 $), la même que les réponses libres
   python voix.py sulafat [--max n]    la voix d'attente (Gemini), gratuite : trente-quatre phrases par appel, coupées d'après la transcription ; « sulafat-legere » = le petit modèle
Les prises restent dans _brut/voix/<voix>/, chaque clip est relu par une transcription (Deepgram) avant d'entrer dans le site.
Le site ne garde qu'UNE voix : on ne pose les clips que d'une seule, jamais un mélange."""
import sys, os, re, json, io, time, wave, base64, subprocess, difflib, unicodedata, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
import numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(ICI, "conseil")); sys.stdout.reconfigure(encoding="utf-8")
import savoir as V; V.construire(); TEXTES = {V.cle(t): V.parle(t) for t in V.phrases}
ARG = sys.argv[1:]; NOM = ARG[0]; BR = os.path.join(ICI, "_brut/voix", NOM); DST = os.path.join(ICI, "../site/assets/voix"); os.makedirs(BR, exist_ok=True); os.makedirs(DST, exist_ok=True)
def cle(f): return re.search(r"KEY\s*=\s*[\"']?([^\"'\r\n]+)", open(os.path.join(ICI, "../../../secrets", f), encoding="utf-8").read())[1]
def http(u, d=None, h={}, t=90): return urllib.request.urlopen(urllib.request.Request(u, d, h), timeout=t).read()
def pcm(o): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"], input=o, stdout=subprocess.PIPE, check=True).stdout, np.int16).astype(np.float32) / 32768
def ecrire(k, y): w = wave.open(os.path.join(BR, k + ".wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
def fort(y, p=240): n = len(y) // p; return np.sqrt((y[:n * p].reshape(n, p) ** 2).mean(1))          # un niveau toutes les 10 ms
def rogner(y): f = fort(y); q = np.flatnonzero(f > max(.004, f.max() * .02)); a, b = max(0, q[0] - 5) * 240, min(len(f), q[-1] + 14) * 240; y = y[a:b].copy(); m = min(len(y), 700); y[:240] *= np.linspace(0, 1, 240); y[-m:] *= np.linspace(1, 0, m); return y
manque = [k for k in TEXTES if not os.path.exists(os.path.join(BR, k + ".wav"))]; print(NOM, len(TEXTES), "phrases,", len(manque), "à dire,", sum(len(TEXTES[k]) for k in manque), "caractères")
if "--voir" in ARG: sys.exit()
def agathe(k):
    # la voix gratuite (crédit Deepgram) : la même dira les réponses libres de Karaba (api/karaba.js), donc une seule voix partout
    for essai in range(4):
        try: ecrire(k, rogner(pcm(http("https://api.deepgram.com/v1/speak?model=aura-2-agathe-fr&encoding=linear16&container=wav&sample_rate=24000", json.dumps({"text": TEXTES[k]}).encode(), {"Authorization": "Token " + cle("deepgram.env"), "Content-Type": "application/json"})))); return True
        except urllib.error.HTTPError as e: print("Deepgram", e.code, e.read()[:120]) if e.code != 429 else None; time.sleep(2 + 3 * essai)
    return False
def alimata(k):
    H = {"Authorization": "Bearer " + cle("wavespeed.env"), "Content-Type": "application/json"}; u = "https://api.wavespeed.ai/api/v3/"
    r = json.loads(http(u + "elevenlabs/eleven-v4-turbo", json.dumps({"text": "[warmly] " + TEXTES[k], "voice_id": "4SFJvuIUvxaPLgk8FoK3", "stability": .55, "similarity": .75}).encode(), H))["data"]["id"]
    for _ in range(60):
        time.sleep(1.2); q = json.loads(http(u + f"predictions/{r}/result", None, H))["data"]
        if q["status"] == "completed": ecrire(k, rogner(pcm(http(q["outputs"][0])))); return True
        if q["status"] == "failed": print("raté", k, q.get("error")); return False
mots = lambda t: re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFD", t.lower().replace("œ", "oe")).encode("ascii", "ignore").decode()).split()
def ecoute(o, t="audio/wav"): return json.loads(http("https://api.deepgram.com/v1/listen?model=nova-3&language=fr&numerals=false", o, {"Authorization": "Token " + cle("deepgram.env"), "Content-Type": t}))["results"]["channels"][0]["alternatives"][0]
MODELE = "gemini-3.8-flash-lite-tts" if NOM.endswith("legere") else "gemini-3.8-flash-tts"     # chacun a son quota du jour (une douzaine d'appels gratuits)
def sulafat(L):
    # la voix lit TOUT ce qu'on lui donne, consigne comprise : on n'envoie que les phrases, et c'est la transcription qui dit où couper
    b = json.dumps({"contents": [{"parts": [{"text": "\n\n".join(TEXTES[k] for k in L)}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Sulafat"}}}}}).encode()
    for essai in range(3):
        try: r = json.loads(http("https://generativelanguage.googleapis.com/v1beta/models/" + MODELE + ":generateContent", b, {"x-goog-api-key": cle("gemini.env"), "Content-Type": "application/json"}, 280)); break
        except urllib.error.HTTPError as e:
            x = e.read().decode(); print("Gemini", e.code, "quota du jour fini" if "PerDay" in x else x[:200].replace("\n", " "), flush=True)
            if e.code != 429 or "PerDay" in x: return 0
            time.sleep(25)
    else: return 0
    d = r["candidates"][0]["content"]["parts"][0]["inlineData"]; o = base64.b64decode(d["data"]); y = pcm(o) if "wav" in d["mimeType"] else np.frombuffer(o, np.int16).astype(np.float32) / 32768
    s = io.BytesIO(); w = wave.open(s, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close(); M = ecoute(subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-b:a", "64k", "-f", "mp3", "-"], input=s.getvalue(), stdout=subprocess.PIPE, check=True).stdout, "audio/mpeg")["words"]
    A, fins = "", []; ou = []
    for k in L: A += "".join(mots(TEXTES[k])); fins.append(len(A))
    B = ""
    for i, m in enumerate(M): z = "".join(mots(m["word"])); B += z; ou += [i] * len(z)
    P = {}
    for x, z, n in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for j in range(n): P[x + j] = z + j
    f = fort(y); coupes = [0]
    for q in fins[:-1]:
        g = next((P[j] for j in range(q - 1, max(-1, q - 12), -1) if j in P), None); h = next((P[j] for j in range(q, min(len(A), q + 12)) if j in P), None)
        if g is None or h is None: coupes.append(None); continue
        a, z = int(M[ou[g]]["end"] * 100), int(M[ou[h]]["start"] * 100); a, z = min(a, z) - 4, max(a, z) + 4; e = np.convolve(f[max(0, a):z + 1], np.ones(5) / 5, "same"); coupes.append(max(0, a) + int(np.argmin(e)))
    coupes.append(len(f)); n = 0
    for k, a, z in zip(L, coupes[:-1], coupes[1:]):
        if a is not None and z is not None and z - a > 20: ecrire(k, rogner(y[a * 240:z * 240])); n += 1
    return n
if manque:
    if NOM in ("alimata", "agathe"):
        with ThreadPoolExecutor(4) as p: print(sum(bool(x) for x in p.map(alimata if NOM == "alimata" else agathe, manque)), "dites")
    else:
        n = 34; lots = [manque[i:i + n] for i in range(0, len(manque), n)][:int(ARG[ARG.index("--max") + 1]) if "--max" in ARG else 99]
        with ThreadPoolExecutor(2) as p: print(sum(p.map(sulafat, lots)), "dites")
# ---- la relecture : ce qu'on entend est-il ce qui est écrit ?
JR = os.path.join(BR, "relu.json"); relu = json.load(open(JR, encoding="utf-8")) if os.path.exists(JR) else {}
def relire(k):
    f = os.path.join(BR, k + ".wav"); s = f"{os.path.getsize(f)}-{int(os.path.getmtime(f))}"
    if relu.get(k, [0])[0] == s: return
    try: r = ecoute(open(f, "rb").read())["transcript"]
    except Exception as e: print("relecture", k, e); return
    relu[k] = [s, round(difflib.SequenceMatcher(None, "".join(mots(TEXTES[k])), "".join(mots(r))).ratio(), 3), r]
la = [k for k in TEXTES if os.path.exists(os.path.join(BR, k + ".wav"))]
with ThreadPoolExecutor(8) as p: list(p.map(relire, la))
json.dump(relu, open(JR, "w", encoding="utf-8"), ensure_ascii=False, indent=0); faux = [k for k in la if relu.get(k, [0, 0])[1] < .8]
for k in faux: print("À REFAIRE", k, relu.get(k, [0, 0, ""])[1], "|", TEXTES[k], "→", relu.get(k, ["", 0, ""])[2])
print(len(la) - len(faux), "bonnes sur", len(la))
if "--refaire" in ARG:
    for k in faux: os.remove(os.path.join(BR, k + ".wav"))
    sys.exit()
# ---- dans le site : une seule voix, même niveau pour toutes, 48 kbit/s
if "--poser" in ARG:
    assert len(la) == len(TEXTES), "il manque des phrases : on ne pose pas une voix à trous"
    for f in os.listdir(DST): os.remove(os.path.join(DST, f)) if f.endswith(".mp3") else None
    def poser(k): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(BR, k + ".wav"), "-af", "highpass=f=70,loudnorm=I=-17:TP=-1.5:LRA=9,aresample=24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "48k", os.path.join(DST, k + ".mp3")], check=True)
    with ThreadPoolExecutor(3) as p: list(p.map(poser, la))
    print("posées :", len(la), "clips,", sum(os.path.getsize(os.path.join(DST, f)) for f in os.listdir(DST)) // 1024, "Ko au total ; relancer conseil/savoir.py")
