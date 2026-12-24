"""PCS. · la voix : plusieurs prises des phrases demandées, on garde celle que Whisper comprend le mieux : python prises.py 4 8 9 10"""
import difflib, io, json, re, sys, unicodedata, urllib.request, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
from voix import PHRASES
sys.stdout.reconfigure(encoding="utf-8"); ICI = Path(__file__).resolve().parent
cle = re.search(r"DEEPGRAM_API_KEY=(\S+)", (ICI.parents[2] / "secrets/deepgram.env").read_text("utf-8")).group(1).strip("\"'")
norme = lambda t: re.sub(r"[^a-z0-9]", "", "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn").replace("seize", "16").replace("six mille", "6000").replace("6 000", "6000").replace("trois d", "3d").replace("peceesse", "pcs"))
def prise(a):
    k, n = a; r = urllib.request.Request("https://api.deepgram.com/v1/speak?model=aura-2-hector-fr&encoding=linear16&sample_rate=48000&container=wav", json.dumps({"text": PHRASES[k][1]}).encode(), {"Authorization": "Token " + cle, "Content-Type": "application/json"}); return k, urllib.request.urlopen(r, timeout=60).read()
K = [int(x) for x in sys.argv[1:]]
with ThreadPoolExecutor(6) as p: R = list(p.map(prise, [(k, n) for k in K for n in range(3)]))
m = WhisperModel("small", compute_type="int8", cpu_threads=4)
for k in K:
    C = []
    for _, o in (x for x in R if x[0] == k):
        y = np.frombuffer(o[44:44 + (len(o) - 44) // 2 * 2], np.int16).astype(np.float32) / 32768; q = np.flatnonzero(abs(y) > .012)
        if not len(q): continue
        t = "".join(z.text for z in m.transcribe(np.pad(y, 9600)[::3].copy(), language="fr", beam_size=1)[0]); C.append((round(difflib.SequenceMatcher(None, norme(t), norme(PHRASES[k][1])).ratio(), 2), -round((q[-1] - q[0]) / 48000, 2), t, o))
    C.sort(key=lambda c: c[:2], reverse=True); (ICI / "voix/hector" / f"{k:02d}.wav").write_bytes(C[0][3]); print(k, PHRASES[k][1], [c[:3] for c in C], flush=True)
