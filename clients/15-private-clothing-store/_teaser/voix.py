# -*- coding: utf-8 -*-
"""PCS. · LE TEASER, la voix off (Deepgram Aura-2) : python voix.py [agathe|hector] → voix/<nom>/NN.wav, puis vérifie chaque phrase (Whisper)."""
import numpy as np
import json, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ICI = Path(__file__).resolve().parent
# (temps de musique où la phrase commence, ce qui est dit)
PHRASES = [
    (0.35, "Devine son prix !"),
    (3.25, "Point par point, pièce par pièce."),
    (8.15, "Rien n'est filmé !"),
    (10.3, "Tout est en trois D."),
    (16.7, "Il y en a seize !"),
    (19.4, "Le magasin est dans ton téléphone."),
    (24.2, "Hop, dans le sac !"),
    (26.1, "Alors ?"),
    (27.15, "Six mille francs !"),
    (28.75, "Commente pécéesse !"),
    (31.15, "Tu vends, toi aussi ?"),
    (33.45, "On te fait ton magasin en trois D."),
    (36.4, "Commente : magasin !"),
]
if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    cle = re.search(r"DEEPGRAM_API_KEY=(\S+)", (ICI.parents[2] / "secrets/deepgram.env").read_text("utf-8")).group(1).strip("\"'")
    def dire(a):
        nom, k = a; f = ICI / "voix" / nom / f"{k:02d}.wav"; f.parent.mkdir(parents=True, exist_ok=True)
        r = urllib.request.Request(f"https://api.deepgram.com/v1/speak?model=aura-2-{nom}-fr&encoding=linear16&sample_rate=48000&container=wav", json.dumps({"text": PHRASES[k][1]}).encode(), {"Authorization": "Token " + cle, "Content-Type": "application/json"})
        prises = []
        for _ in range(4): # la voix change à chaque prise, et rend parfois du vide : on garde la plus courte qui dit tout
            o = urllib.request.urlopen(r, timeout=60).read(); y = abs(np.frombuffer(o[44:44 + (len(o) - 44) // 2 * 2], np.int16).astype(float)); q = np.flatnonzero(y > 400)
            if len(q) and (q[-1] - q[0]) / 48000 > .045 * sum(c.isalpha() for c in PHRASES[k][1]): prises.append(((q[-1] - q[0]) / 48000, o))
        prises.sort(key=lambda z: z[0]); f.write_bytes(prises[0][1])
    noms = [a for a in sys.argv[1:] if a[0] != "-"] or ["hector"]
    with ThreadPoolExecutor(6) as p: list(p.map(dire, [(n, k) for n in noms for k in range(len(PHRASES))]))
    if "--sans-verif" in sys.argv: sys.exit()
    import numpy as np
    from faster_whisper import WhisperModel
    m = WhisperModel("small", compute_type="int8")
    for n in noms:
        for k, (t, x) in enumerate(PHRASES):
            f = ICI / "voix" / n / f"{k:02d}.wav"; y = np.frombuffer(f.read_bytes()[44:], np.int16).astype(float); q = np.flatnonzero(abs(y) > 400); d = (q[-1] - q[0]) / 48000
            place = ((PHRASES[k + 1][0] if k + 1 < len(PHRASES) else 39) - t) * .594
            s, _ = m.transcribe(str(f), language="fr"); print(n, k, f"parle {d:.2f} s / place {place:.2f} s", "SERRÉ" if d > place else "", "|", x, "→", "".join(z.text for z in s), flush=True)
