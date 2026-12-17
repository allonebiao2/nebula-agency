# La voix devant la musique : mixer en sonie, pas en crête (2026-12-17)

**Le problème.** Vidéo TikTok B (« Le pot qui reste »), Mongazi : « j'arrive pas à entendre ce que dit la fille ».
Voix et musique étaient normalisées **en crête** (-1 dBFS chacune). Une musique amapiano est très compressée : à crête
égale, elle sonne aussi fort que la voix, soit à peu près 0 LU d'écart pendant la parole. Le ducking à -8 dB ne
suffisait pas.

**Mesurer avant de toucher** (outils du 17/12, refaits facilement) :
- **Whisper** (faster-whisper « small ») transcrit la voix seule puis le mixage, et compte les mots retrouvés contre le
  texte : **94 %** pour la voix seule, **80 %** pour le mixage. C'est la mesure qui tranche.
- **La clarté** : écart voix / fond dans la bande de la parole (300 à 4 000 Hz), par fenêtres de 50 ms, là où la voix
  parle (médiane, 10 % les pires, part des instants sous +6 dB). Elle dit aussi **à quelle seconde** et **qui** couvre
  la voix : la musique ou un bruitage. Fonction `clarte()` de `_studio-video/_outils/pot_ina.py`.

**Le réglage** (`_studio-video/_outils/pot_ina.py`, constantes en tête du fichier) :
1. **La voix** : passe-haut 85 Hz, -2,5 dB à 250 Hz (le flou), +3,5 dB à 3,2 kHz (la présence) ; puis **chaque phrase
   ramenée au niveau médian** (une page de dialogue = une phrase, de -4 à +9 dB, fondus de 80 ms : le chuchoté remonte) ;
   un compresseur doux (seuil -24 dB, ratio 3, attaque 5 ms) ; enfin **-16 LUFS**.
2. **La musique** : passe-haut 35 Hz, creusée à 1,1 kHz (-2,5 dB) et 2,6 kHz (-5 dB) pour laisser la place à la voix,
   posée à **-22 LUFS**, soit 6 LU sous la voix.
3. **Le ducking en deux bandes** : quand la voix parle, les graves de la musique (sous 250 Hz : la basse, l'énergie) ne
   baissent que de 6 dB, tout le reste baisse de 14 dB. La vidéo garde son punch et la voix a la place. Découpe par
   FFT : graves + reste = le signal exact, sans déphasage.
4. **Les bruitages** : seuls les coups sourds (impact, sac) passent presque entiers (-3 dB sous la voix). Tout ce qui
   sonne dans la bande de la parole (souffles, fouets, clics, cloches, bulles, porte) baisse de 10 dB sous la voix. Les
   souffles du zoom ont aussi été baissés à la source.
5. Le tout à **-14 LUFS** (loudnorm en deux passes), crête -1,5 dBTP. Le son se remonte seul sur la vidéo déjà rendue :
   `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k`.

**Résultat** : clarté médiane +18 puis **+22 dB**, instants sous +6 dB de 16 % à **7 %**, Whisper de 80 % à **93 %**
(la voix seule fait 94 %). Les mots encore manqués le sont aussi dans la voix seule, sauf « tourne ».

**Les deux pièges.**
- **Une crête ne dit rien du volume perçu** : régler toujours en LUFS.
- **On ne juge pas l'intelligibilité à l'oreille quand on connaît le texte** : on l'entend toujours, parce qu'on sait ce
  qui est dit. Le spectateur, lui, ne le sait pas. Seule une transcription automatique donne une mesure honnête.

Renvois : `_knowledge/tiktok/ALGORITHME.md` (§ 5, point 8) · `_studio-video/src/tiktok-ina-b/SCRIPT.md` (§ 6).
