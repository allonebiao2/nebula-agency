# Une assistante qui entend, répond à tout et vend, sans abonnement (24/12/2026)

Modèle à recopier : `00-nebula-agency/v10/_outils/` (`src/oreille.js`, `src/conseil.js`, `src/cerveau.js`, `api/karaba.js`).

- **Les fiches d'abord, l'IA ensuite.** Un moteur local donne une certitude de 0 à 1. Au-dessus de 0,5 il répond (tout de suite,
  prix exacts) ; en dessous, la question part au serveur ; si le serveur se tait, la fiche sert de repli.
- **Gratuit chez Cloudflare** : `_worker.js` + `_routes.json` limité à `/api/*` ; Workers AI offre 10 000 neurones par jour,
  sans facture au-delà. Gemma 4 vend bien en français, sans réflexion (`enable_thinking: false`) : 2 à 3 s. Un second modèle part en
  course si le premier n'a rien dit après 3,2 s.
- ⛔ **Une consigne n'est pas un contrôle** : relire la réponse phrase par phrase et ôter tout prix hors grille, numéro, lien, cadeau,
  promesse, déplacement. Et ne faire dire par le serveur que des phrases qu'il a signées, sinon n'importe qui use la voix.
- **Les modèles se trompent sur les nombres et sur l'actualité** : calculer soi-même, joindre des notes Wikipédia et la date.
- **Le micro** : la reconnaissance du navigateur marche sur Android et Chrome. Sur iPhone, et dans TikTok, Facebook ou
  Instagram, elle existe mais ne répond pas toujours : chien de garde, puis `MediaRecorder` + transcription (Whisper).
- **iPhone** : `audio.volume` ne se règle pas (il relit 1). Pour baisser la musique, il faut la mettre en pause. Et
  `navigator.audioSession.type = 'play-and-record'` le temps d'écouter, `'playback'` ensuite.
- ⚠️ Ne faire revenir la musique qu'après 0,8 s de vrai silence, sinon elle repart entre deux phrases.
- **Essayer un micro sans micro** : Chrome avec `--use-fake-device-for-media-stream --use-file-for-fake-audio-capture=voix.wav`,
  la voix étant fabriquée. Et un faux `SpeechRecognition` qui « entend » une liste de phrases.
- ⚠️ Le navigateur de test gonfle jusqu'à 3 Go et fait échouer des contrôles justes : le relancer, et attendre que
  l'ancienne adresse soit libre (sinon le nouveau n'écoute que sur `[::1]`).
