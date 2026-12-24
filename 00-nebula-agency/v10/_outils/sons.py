# -*- coding: utf-8 -*-
"""Les vrais bruitages : python sons.py [--prendre] → site/assets/son/fx.mp3 (un seul fichier, découpé par src/fx.js).
Licence Pixabay (usage commercial libre, sans mention obligatoire), relevés le 24/12/2026 ; aucun n'est généré par IA ni signalé Content ID.
Chaque ligne : nom, n° Pixabay, fichier, auteur, début, durée gardée, fondu de fin, coupe-haut éventuel."""
import os, sys, subprocess, json, urllib.request
import numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); BR = os.path.join(ICI, "_brut/sons"); os.makedirs(BR, exist_ok=True); sys.stdout.reconfigure(encoding="utf-8"); T = 44100
L = [("toucher", 140881, "2023/02/28/audio_52ccaf1a85", "Universfield", .16, 0), ("inter1", 382714, "2025/07/30/audio_4858a65b3c", "DRAGON-STUDIO", .12, 0), ("inter2", 382712, "2025/07/30/audio_80ea3e1eb6", "DRAGON-STUDIO", .2, 0), ("inter3", 156813, "2023/07/04/audio_5d952efb1c", "SoundReality", .12, 0),
 ("prendre1", 183944, "2024/01/02/audio_d78bbc68af", "floraphonic", .3, 0), ("prendre2", 183945, "2024/01/02/audio_d7c067ff5b", "floraphonic", .5, 0), ("passage1", 592513, "2026/08/26/audio_3e48e0ee98", "Sdanezis", 1.2, 1400), ("passage2", 592509, "2026/08/26/audio_fdbc4768a2", "Sdanezis", 1., 1400),
 ("porte", 518625, "2026/04/12/audio_1863951cb5", "LitUpSubway", 1.1, 5000), ("poser1", 189096, "2024/02/01/audio_fcbe14018f", "floraphonic", .22, 0), ("poser2", 189099, "2024/02/01/audio_df90579117", "floraphonic", .26, 0), ("cristal", 36036, "2022/03/10/audio_bbde917866", "freesound_community", 1.3, 0), ("lueur", 526562, "2026/04/29/audio_850a8bea9b", "SoundShelfStudio", .7, 0),
 ("page1", 419580, "2025/10/13/audio_cad4b39385", "XpMonster", .66, 0), ("page2", 499646, "2026/03/10/audio_eb81be454b", "DRAGON-STUDIO", .8, 0), ("applaus", 96213, "2022/03/19/audio_6b55a687c5", "freesound_community", 2.6, 6500), ("projo", 96516, "2022/03/19/audio_bf5be5a640", "freesound_community", 1.1, 0), ("photo", 6305, "2021/08/04/audio_c61ad10486", "freesound_community", .34, 0),
 ("caisse", 376867, "2025/07/18/audio_f1c1d0ad73", "DRAGON-STUDIO", 1.05, 0), ("clochette", 6405, "2021/08/04/audio_cbdaac3beb", "freesound_community", 1.9, 0), ("envoi", 631457, "2026/11/03/audio_31840e9aa2", "DRAGON-STUDIO", .42, 5000), ("bulle", 146623, "2023/04/17/audio_b34c0f2e71", "Universfield", .55, 0)]
if "--prendre" in sys.argv:
    for n, i, f, *_ in L:
        d = os.path.join(BR, n + ".mp3")
        if not os.path.exists(d): o = urllib.request.urlopen(urllib.request.Request(f"https://cdn.pixabay.com/audio/{f}.mp3", headers={"User-Agent": "Mozilla/5.0", "Referer": "https://pixabay.com/"}), timeout=60).read(); assert o[:3] == b"ID3" or o[0] == 255, n; open(d, "wb").write(o)
V, debuts, t = [np.zeros(int(.1 * T), np.float32)], {}, .1
for n, i, f, a, duree, haut in L:
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(BR, n + ".mp3"), "-af", "highpass=f=60" + (f",lowpass=f={haut}" if haut else ""), "-f", "f32le", "-ac", "1", "-ar", str(T), "-"], stdout=subprocess.PIPE, check=True).stdout, np.float32)
    p = 220; e = np.sqrt((y[:len(y) // p * p].reshape(-1, p) ** 2).mean(1)); q = np.flatnonzero(e > e.max() * (.12 if n.startswith("passage") else .05)); a0 = max(0, q[0] * p - 260); y = y[a0:a0 + int(duree * T)].copy(); m = max(300, int(len(y) * (.6 if n in ("applaus", "clochette", "cristal") or n.startswith("passage") else .3))); y[:60] *= np.linspace(0, 1, 60); y[-m:] *= np.linspace(1, 0, m) ** 1.6
    # même force ressentie : le quart le plus fort de chaque prise est mis au même niveau
    e = np.sort((y[:len(y) // p * p].reshape(-1, p) ** 2).mean(1))[::-1]; y *= .16 / np.sqrt(e[:max(2, len(e) // 4)].mean()); y = np.tanh(y * 1.05) if abs(y).max() > .8 else y; y *= min(1, .9 / abs(y).max())
    debuts[n] = [round(t, 3), round(len(y) / T, 3)]; V += [y.astype(np.float32), np.zeros(int(.12 * T), np.float32)]; t += len(y) / T + int(.12 * T) / T
o = np.concatenate(V); d = os.path.join(ICI, "../site/assets/son/fx.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(T), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "72k", d], input=o.tobytes(), check=True)
open(os.path.join(ICI, "src/fx.js"), "w", encoding="utf-8", newline="\n").write("// Où commence chaque bruitage dans assets/son/fx.mp3, et combien il dure (écrit par sons.py)\nexport default " + json.dumps(debuts).replace('"', "") + ";\n")
open(os.path.join(ICI, "SONS.md"), "w", encoding="utf-8", newline="\n").write("# Les bruitages de la vitrine\n\nVraies prises de son, Pixabay, licence Pixabay (usage commercial libre). Fabriqués par `sons.py`.\n\n" + "\n".join(f"- {n} : pixabay.com/sound-effects, n° {i}, {a}" for n, i, f, a, *_ in L) + "\n")
print(len(L), "bruitages,", round(t, 1), "s,", os.path.getsize(d) // 1024, "Ko")
