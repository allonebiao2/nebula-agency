# Une page Artifact publiée bloque fetch et les data URI (2026-12-08)

**Constaté** sur « Le présentoir INA » (https://claude.ai/artifact/DyocqWDSU1Ya4c1Euf3NEK) : en local, tout s'affichait ;
en ligne, la pièce (textures chargées par balise d'image) était là, mais **les produits, le vase et la plante
manquaient**, et l'éclairage HDR aussi. Tout ce qui passait par `fetch` (GLTFLoader, FileLoader) ou par une data URI
était refusé par la règle de sécurité de la page.

**Ce qui passe** : les modules JavaScript (`import()`, la carte d'imports) et les images (`TextureLoader`).
**La parade** : `monde/_outils/glb_en_module.py` met la géométrie en base64 dans un module (GLB sans images) et liste
les textures par matière ; la page décode et appelle `GLTFLoader.parse`, pose les textures elle-même ;
le HDR passe par `HDRLoader().parse` puis une `DataTexture`.

**La leçon de méthode** : un banc d'essai qui ne reproduit pas les conditions réelles ne prouve rien. Le banc porte
maintenant `connect-src 'none'` (et n'utilise plus `wait_for_function`, qui évalue une chaîne : refusée).
Vérifié ensuite EN LIGNE dans Chrome : produits, prise en main, panier 1 × 18 000 F.
