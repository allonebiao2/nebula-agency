# -*- coding: utf-8 -*-
"""PCS. · LE TEASER, la bande-son : la musique du catalogue (private.mp3, elle tombe quand la paire est finie) et des bruits calés à l'image près.
    python son.py            écrit son.wav (48 kHz, stéréo)      python son.py --seuls    les bruits sans la musique, pour les écouter"""
import subprocess, sys; from pathlib import Path; import numpy as np; from scipy.signal import butter, sosfilt, fftconvolve
sys.stdout.reconfigure(encoding="utf-8"); ICI = Path(__file__).resolve().parent; R = 48000; TPS = .594; D = 1425 / 60; N = round(D * R); rng = np.random.default_rng(7)
b = lambda n: n * TPS
# le film : 32 temps, plus l'appel aux vendeurs (285 images) glissé au temps 31
K = 285 / 60; k9 = lambda n: b(31) + n * TPS # K : ce que l'appel ajoute ; k9 : un temps dans ce plan
lire = lambda f, de=0, d=None: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(de), *(["-t", str(d)] if d else []), "-i", str(f), "-ac", "2", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).T.astype(float).copy()
S = np.zeros((2, N + 3 * R)); E = np.zeros_like(S) # les bruits ; et ce qui part dans la réverbération
def poser(x, t, g=1., pan=0., rev=0.):
    i = round(t * R); x = np.atleast_2d(x); x = x if len(x) == 2 else np.vstack([x[0] * np.cos((pan + 1) * np.pi / 4), x[0] * np.sin((pan + 1) * np.pi / 4)]) * 1.414
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], S.shape[1] - i); S[:, i:i + n] += x[:, :n] * g; E[:, i:i + n] += x[:, :n] * g * rev
T = lambda d: np.arange(round(d * R)) / R
bruit = lambda d: rng.standard_normal(round(d * R))
def bande(x, a, z, o=2): return sosfilt(butter(o, [max(20, a), min(z, R * .49)], "band", fs=R, output="sos"), x)
passe = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=R, output="sos"), x)
def glisse(f0, f1, d, c=1.): t = T(d); f = f1 + (f0 - f1) * np.exp(-t * c / d * 5); return np.sin(2 * np.pi * np.cumsum(f) / R)
env = lambda d, a=.003, q=5.: np.minimum(1, T(d) / a) * np.exp(-T(d) / d * q)
def balaye(d, f0, f1, q=.55, forme=None): # un souffle dont la couleur glisse
    x = bruit(d); n = len(x); y = np.zeros(n); P = 24; h = n // P + 1; w = np.hanning(2 * h)
    for k in range(P + 1):
        f = f0 * (f1 / f0) ** (k / P); a = max(0, (k - 1) * h); z = min(n, (k + 1) * h)
        if z > a: y[a:z] += bande(x[a:z], f * (1 - q), f * (1 + q)) * w[a - (k - 1) * h:z - (k - 1) * h]
    return y * (forme if forme is not None else np.sin(np.pi * T(d)[:n] / d) ** 1.5)
sature = lambda x, k=2.: np.tanh(x * k) / np.tanh(k)
# ── les matières
def choc(f=52, d=.9, dur=.5): # un coup qui s'entend aussi sur un petit haut-parleur : le grave, et ses harmoniques
    x = glisse(f * 3.6, f, d, 5) * env(d, .001, 6); x = sature(x * 1.4, 2.4); x += .5 * bande(x, 300, 900); c = bruit(.05) * env(.05, .0005, 7); x[:len(c)] += passe(c, 3500) * dur; return x
def clip(f=1900, dur=1.): # deux pièces qui s'emboîtent : un clic sec, un petit corps, un second clic
    x = np.zeros(round(.11 * R)); c = bruit(.006) * env(.006, .0002, 5); x[:len(c)] += bande(c, 1800, 9000) * 1.6; g = sum(np.sin(2 * np.pi * f * m * T(.045)) * a for m, a in ((1, .6), (1.51, .35), (2.37, .2))) * env(.045, .0004, 7); x[:len(g)] += g * .55; k = round(.021 * R); x[k:k + len(c)] += bande(c[::-1].copy(), 1200, 7000) * .8; h = np.sin(2 * np.pi * 190 * dur * T(.07)) * env(.07, .001, 7); x[:len(h)] += h * .7; return x
def froisse(d, serre=130, f0=1800, f1=6500): # du papier : des dizaines de petits craquements
    x = np.zeros(round(d * R))
    for _ in range(int(d * serre)):
        i = int(rng.random() ** 1.2 * len(x)); l = int(R * (.002 + rng.random() * .009)); c = rng.standard_normal(l) * np.exp(-np.arange(l) / l * 5) * (.25 + rng.random() ** 3); n = min(l, len(x) - i); x[i:i + n] += c[:n]
    return bande(x, f0, f1) * (1 - .5 * T(d)[:len(x)] / d)
def cloche(f, d=1.6): return sum(np.sin(2 * np.pi * f * m * T(d)) * a * np.exp(-T(d) * q) for m, a, q in ((1, 1, 3), (2.01, .5, 4.5), (2.99, .3, 6), (4.2, .18, 9), (5.43, .1, 13))) * np.minimum(1, T(d) / .001)
def montee(d, f0=300, f1=7000): t = T(d) / d; return balaye(d, f0, f1, .5, t ** 2.4) + .20 * np.sin(2 * np.pi * np.cumsum(110 * 2 ** (t * 2)) / R) * t ** 3
# ── 1. l'explosion
poser(choc(46, 1.5, 1.), 0, .95, rev=.35); poser(passe(bruit(.5) * env(.5, .001, 6), 5200), 0, .30, rev=.5); poser(np.vstack([balaye(1.5, 2600, 260, .6, np.exp(-T(1.5) * 2.2)), balaye(1.5, 2300, 230, .6, np.exp(-T(1.5) * 2.2))]), .02, .30, rev=.3)
for k in range(26): poser(clip(1500 + 2400 * rng.random(), rng.random() + .6), .03 + rng.random() ** 1.7 * .75, .10 * (1 - k / 40), rng.random() * 1.6 - .8, .5)
for k in (1, 2): poser(choc(74 + 14 * k, .30, .7), b(k), .42, 0, .2); poser(clip(1050, .7), b(k), .30, .2 - .4 * (k % 2), .35); poser(balaye(.5, 2600, 700, .5, np.exp(-T(.5) * 7)), b(k), .20, .4 - .8 * (k % 2), .2)
poser(balaye(.40, 500, 5200, .5, (T(.40) / .40) ** 2), b(3) - .40, .26)
# ── 2. la modélisation
poser(choc(60, .6, .3), b(3), .42, rev=.4)
for k in range(90): # les points se rangent
    u = rng.random(); f = 2200 + 5200 * u; g = np.sin(2 * np.pi * f * T(.03)) * env(.03, .0005, 6); poser(g, b(3) + u ** .8 * .92, .035 + .02 * rng.random(), rng.random() * 2 - 1, .5)
poser(balaye(.95, 6500, 900, .5, np.sin(np.pi * T(.95) / .95) ** 1.2), b(3) + .02, .15, rev=.2)
x = T(.56); s = np.sign(np.sin(2 * np.pi * np.cumsum(140 + 420 * (x / .56) ** 1.5) / R)); poser(bande(s, 500, 5200) * np.sin(np.pi * x / .56) ** .8, b(4.15), .085, rev=.35); poser(balaye(.56, 900, 6200, .4), b(4.15), .16, rev=.2) # le trait qui tisse les fils
la = lambda q: b(3 + q + .27)
poser(clip(900, .8), la(2.75), .55, -.2, .16); poser(choc(105, .22, .8), la(2.85), .55, 0, .12); poser(clip(700, .6), la(2.85), .60, .1, .16); poser(clip(1300, .8), la(3.1), .52, -.1, .16)
for k in range(7): poser(clip(3200 + 200 * k, 1.6), la(3.16 + .29 * k / 7), .16, k / 7 * 1.2 - .6, .2)
for k in range(13): poser(clip(1500 * 2 ** (k / 13), 1.0 + k * .05), la(3.35 + .62 * k / 13), .30 + .012 * k, (-.5 if k % 2 else .5), .16); poser(balaye(.07, 2200, 5200, .5), la(3.35 + .62 * k / 13) - .075, .10, (-.5 if k % 2 else .5))
poser(clip(2600, 1.3), la(3.95), .42, 0, .3); poser(montee(.52, 350, 8000), b(8) - .52, .42, rev=.25)
# ── 3. la paire finie : le coup, la musique tombe
poser(choc(48, 1.2, .9), b(8), .80, rev=.3); poser(balaye(.9, 5200, 400, .55, np.exp(-T(.9) * 4)), b(8), .30, .3, .3)
poser(choc(70, .5, .8), b(9), .55, 0, .2); poser(balaye(.26, 600, 4200, .5, (T(.26) / .26) ** 2), b(9) - .26, .26, .4)
# ── 4. les gros plans
for k, f in enumerate((92, 78, 100, 70)): t = b(10 + k); poser(balaye(.24, 700, 4200, .5, (T(.24) / .24) ** 2), t - .24, .26, -.5 + k * .33); poser(choc(f, .32, .6), t, .44, 0, .15); poser(balaye(.30, 3000, 7800, .35), t, .11, -.4 + k * .27, .3)
# ── 5. les seize
poser(np.vstack([balaye(1.75, 300, 2600, .6), balaye(1.75, 360, 2300, .6)]), b(14) - .05, .24); pas = lambda B: min(16, 1 + int(np.floor((lambda t: 2 ** .5 * t ** 1.5 if t < .5 else 1 - (-2 * t + 2) ** 1.5 / 2)(np.clip((B + .2) / 2.8, 0, 1)) * 15.99))); av = 1
for B in np.arange(0, 2.8, .004):
    if pas(B) != av: av = pas(B); poser(clip(1200 + 90 * av, 1.2), b(14 + B), .24, -.6 + 1.2 * (av % 3) / 2, .12); poser(balaye(.16, 1400, 500, .5), b(14 + B) - .06, .16, .6 - 1.2 * (av % 3) / 2)
for i in range(16): poser(clip(800 + 70 * i, .8), b(14 + 2.5 + .22 * rng.random() + .42 + .012 * i), .22, -.4 if i % 2 else .4, .15)
poser(choc(50, 1., .8), b(17.3), .72, rev=.28); poser(balaye(.62, 600, 3800, .5), b(17.9), .22, -.3, .2); poser(balaye(.55, 3800, 900, .5), b(18.3), .14, .3, .2)
# ── 6. le téléphone
poser(balaye(.62, 300, 3000, .6), b(19) - .08, .34, -.2, .15); poser(choc(82, .3, .5), b(19.75), .30, 0, .15); poser(montee(.30, 500, 5000), b(20.95) - .30, .24)
poser(choc(54, .9, .5), b(20.95), .62, 0, .45); [poser(cloche(f, 1.1), b(20.97) + k * .045, .050, -.5 + k * .33, .6) for k, f in enumerate((1318.5, 1760, 2217.5, 2637))]; poser(balaye(.75, 400, 2600, .55), b(20.95), .26, .2, .25); poser(balaye(.50, 900, 6000, .5, (T(.5) / .5) ** 2.2), b(24) - .50, .36)
# ── 7. le sac
poser(choc(118, .22, .5), b(24.30), .46, 0, .1); poser(froisse(.30, 170), b(24.30), .70, .1, .1); poser(balaye(.34, 2600, 600, .5, (T(.34) / .34) ** 1.6), b(24.95) - .34, .24); poser(choc(66, .42, .9), b(24.95), .95, 0, .12); poser(froisse(.42, 260), b(24.95) + .008, 1.0, -.1, .1); poser(froisse(.36, 210, 2200, 7500), b(25.1), .85, .2, .1); poser(clip(620, .7), b(25.55), .30, 0, .1)
# ── 8. la réponse
poser(balaye(.34, 700, 3200, .5), b(26) - .04, .30, -.2, .15); poser(clip(1500, .9), b(26.45), .22, 0, .3); [poser(balaye(.085, 1500, 3600, .5), b(26.62) + k * .072, .28 + .06 * k, -.4 + .4 * k, .15) for k in range(3)]
poser(choc(50, 1.1, .9), b(27), .90, 0, .3); [poser(cloche(f, 1.7), b(27) + t, g, p, .45) for f, t, g, p in ((1568, 0, .13, -.2), (2093, .085, .15, .2), (3136, .17, .07, 0))]
poser(balaye(.42, 500, 2800, .55), b(28.25), .28, 0, .15); poser(choc(96, .26, .5), b(29.0), .36, 0, .12); [poser(clip(1050, .8), b(k), .26, 0, .3) for k in (30,)]; poser(clip(1050, .8), b(31) + K, .26, 0, .3); poser(balaye(.36, 900, 4200, .5), b(31.15) + K, .22, .3, .15); poser(montee(.52, 260, 7600), D - .52, .46) # le film se ramasse, et l'explosion du début enchaîne
# ── 9. l'appel aux vendeurs : le téléphone éteint se lève, il s'allume, les paires tournent
poser(choc(56, .9, .6), k9(0), .70, 0, .3); poser(balaye(.6, 300, 2600, .6), k9(0), .26, -.2, .2); poser(montee(.5, 400, 7000), k9(2) - .5, .34, 0, .2); poser(choc(50, 1.1, .9), k9(2), .85, 0, .3); [poser(cloche(f, 1.3), k9(2) + k * .05, .07, -.4 + k * .27, .5) for k, f in enumerate((1318.5, 1760, 2217.5, 2637))]
for k in range(5): poser(balaye(.22, 800, 3200, .5), k9(2 + k * .16), .13, -.6 + .3 * k, .2)
poser(choc(64, .6, .8), k9(5), .62, 0, .2); poser(clip(1500, .9), k9(5), .30, 0, .3); poser(balaye(.4, 900, 5200, .5, (T(.4) / .4) ** 2), k9(8) - .4, .24)
# ── la pièce autour, la musique dessous, le tout tenu
t = T(1.1); ri = np.vstack([passe(bruit(1.1), 6500) * np.exp(-t * 5.2), passe(bruit(1.1), 6500) * np.exp(-t * 5.2)]); ri /= np.sqrt((ri ** 2).sum(1, keepdims=True)); S = S + np.vstack([fftconvolve(E[c], ri[c])[:S.shape[1]] for c in (0, 1)]) * .55; S = S[:, :N]
V = np.zeros(N) # LA VOIX : chaque phrase au même niveau, calée sur son temps, sans jamais mordre la suivante
from voix import PHRASES; NOM = next((a for a in sys.argv[1:] if not a.startswith("-")), "alimata"); fin0 = 0
for k, (q, texte) in enumerate(PHRASES):
    x = lire(ICI / "voix" / NOM / f"{k:02d}.wav")[0]; w = np.flatnonzero(abs(x) > .012); x = x[max(0, w[0] - 900):w[-1] + 2400]; place = (PHRASES[k + 1][0] if k + 1 < len(PHRASES) else (D - .25) / TPS) * TPS - q * TPS - .06; v = min(1.22, max(1.0, len(x) / R / place))
    tmp = ICI / "phrase.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-af", f"atempo={v:.4f},highpass=f=85,equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.1:g=3.5,acompressor=threshold=-24dB:ratio=3:attack=5:release=120", "-c:a", "pcm_f32le", "-ar", str(R), str(tmp)], input=x.astype(np.float32).tobytes(), check=True); x = lire(tmp)[0]; tmp.unlink()
    a = np.abs(x) > .02; x = x / np.sqrt((x[a] ** 2).mean()) * .20; x[:240] *= np.linspace(0, 1, 240); x[-1200:] *= np.linspace(1, 0, 1200); i = round(q * TPS * R); n = min(len(x), N - i); V[i:i + n] += x[:n]; print(f"{texte:42s} {q * TPS:5.2f} → {q * TPS + n / R:5.2f} s  x{v:.2f}", "CHEVAUCHE" if q * TPS < fin0 - .03 else ""); fin0 = q * TPS + n / R
pv = (np.convolve(np.abs(V), np.ones(4800) / 4800, "same") > .006).astype(float); pv = np.convolve(pv, np.hanning(7200) / np.hanning(7200).sum(), "same") # 1 quand elle parle
def dessous(x, grave, voix): bas = np.fft.irfft(np.fft.rfft(x, axis=1) * (1 / (1 + (np.fft.rfftfreq(N, 1 / R) / 250) ** 4)), N, axis=1); return bas * 10 ** (-grave * pv / 20) + (x - bas) * 10 ** (-voix * pv / 20)
seuls = "--seuls" in sys.argv; M = lire(ICI.parent / "site/assets/son/private.mp3", 7.02 - b(8), D + .2)[:, :N]; M = np.pad(M, ((0, 0), (0, N - M.shape[1])))
S = np.tanh(S * 1.7) / 1.7 # les gros coups sont tassés : la musique peut rester forte entre eux, même sur un petit haut-parleur
g = np.ones(N) * .92; tt = np.arange(N) / R; g[tt < b(8)] = .84
for t0, p, r in ((0, .7, .7), (b(8), .35, .25), (b(17.3), .4, .3), (b(20.95), .4, .35), (b(24.95), .55, .3), (b(27), .6, .5), (b(28.9), .2, .2)): g *= 1 - p * np.where(tt >= t0, np.exp(-np.maximum(0, tt - t0) / r), np.exp(-np.maximum(0, t0 - tt) / .02)) # la musique s'efface sous chaque coup
g *= np.clip((D - tt) / .30, 0, 1) ** .7
Mg = M * g; Y = S if seuls else dessous(S, 6, 13) + dessous(Mg, 8, 16) + V * 1.45; Y = passe(Y, 28, "high"); Y = np.tanh(Y * 1.15) / 1.15; f = np.clip(tt / .002, 0, 1) * np.clip((D - tt) / .004, 0, 1); Y *= f
brut = ICI / "brut.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", str(brut)], input=Y.T.astype(np.float32).tobytes(), check=True)
def sonie(p): r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr.split("Summary:")[1]; v = lambda k: float(r.split(k)[1].split()[0]); return v("I:"), v("Peak:")
i, pk = sonie(brut); sortie = ICI / ("bruits.wav" if seuls else "son.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(brut), "-af", f"highshelf=f=1200:g=2.5,volume={-14.2 - i:.2f}dB,alimiter=limit=0.84:attack=2:release=60:level=disabled", "-ar", str(R), "-c:a", "pcm_s24le", str(sortie)], check=True); brut.unlink(); print(sortie.name, "avant", (i, pk), "après", sonie(sortie), f"{D:.3f} s")
B8 = S.mean(0); print("bruits, par temps (dB) :", " ".join(f"{20 * np.log10(1e-4 + np.sqrt((B8[round(b(k) * R):round(b(k + 1) * R)] ** 2).mean())):.0f}" for k in range(32))); B9 = (M * g).mean(0); print("musique, par temps (dB):", " ".join(f"{20 * np.log10(1e-4 + np.sqrt((B9[round(b(k) * R):round(b(k + 1) * R)] ** 2).mean())):.0f}" for k in range(32)))
