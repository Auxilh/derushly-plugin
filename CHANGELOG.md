# Changements

## 0.2.0 (7 décembre 2026)

- Vidéos de référence : `reference` / `reference_study` lisent une vidéo d'exemple et donnent son format, son rythme (plans, coupes par minute, durées), ses couleurs principales et des images clés, pour que l'agent s'en inspire. Fichiers locaux seulement ; la vidéo n'est ni copiée dans le projet ni rendue. Non proposé par la version hébergée.
- Quatre nouveaux modèles : témoignage (`testimonial` : citation, la personne à l'image avec son nom, résultat, écran de fin), annonce produit (`product` : lancement, produit sur une carte, atouts), story en chapitres (`story`) et tutoriel en étapes (`tutorial`). Ils placent les médias donnés ou, sans média, se remplissent de cartes aux couleurs de la marque.
- Choisir et changer de voix : `voices` / `voices_list` listent les voix de chaque moteur (langue, genre, voix par défaut) ; `voice sample` / `voice_sample` font un court extrait à écouter, gardé en cache ; `voice replace` / `voice_replace` redisent une ligne avec une autre voix, au même endroit, avec ses sous-titres recalés, annulable. Dans l'éditeur : liste des voix, bouton « Écouter » et « Changer la voix ».
- Voix gratuite sans Python : sans moteur choisi, la voix Kokoro tourne dans Node, dans la langue du projet (anglais, français, espagnol, italien, portugais du Brésil, hindi). Son modèle et son moteur se téléchargent une fois au premier usage (environ 220 Mo), après l'accord de l'utilisateur, avec une barre de progression, chaque fichier vérifié par empreinte. `doctor` indique si elle est téléchargée.
- FFmpeg n'est plus à installer : il est téléchargé à l'installation npm (ou par `doctor --fix`) s'il manque sur la machine, vérifié par empreinte SHA-256. Un FFmpeg déjà installé reste utilisé.
- Le premier rendu installe ce qui manque (FFmpeg, moteur HyperFrames, navigateur de rendu), après l'accord de l'utilisateur, avec une barre de progression : en ligne de commande, dans l'éditeur, et pour les agents (`render_status` donne l'avancement, `doctor` envoie la progression au client MCP).
- Versions par langue : la même vidéo dans d'autres langues, dans le même projet (`languages` dans `project.json`, facultatif). Chaque version a ses textes, ses sous-titres et sa voix ; contrôle, images et rendu par langue (`--lang`, `language`), combinables avec les formats.
- Traduction en une passe : `lang texts` / `translation_get` donnent tous les textes, sous-titres et lignes de voix d'une version ; `lang translate` / `translation_set` les écrivent en une seule modification. La voix et les sous-titres d'une version se génèrent avec `--lang` / `languageVersion`.
- Écriture de droite à gauche : l'arabe, l'hébreu, le persan et l'ourdou s'affichent dans le bon sens dans les blocs et les sous-titres (`lang` et `dir` sur la page).
- Le contrôle signale les caractères que la police de la marque ne sait pas dessiner (`missing_glyphs`).
- Éditeur : choix de la langue affichée, onglet Langues, textes et sous-titres modifiables par version.

## 0.1.1 (2 décembre 2026)

- Liens des paquets npm vers le dépôt public [Auxilh/derushly-plugin](https://github.com/Auxilh/derushly-plugin) (plugin, documentation, tickets, signalement des failles).

## 0.1.0 (1er décembre 2026)

Première version.

- Projet en fichiers lisibles (`project.json`), import de HyperFrames, historique et journal.
- Création à partir de médias, montage multi-pistes, transitions, kits de marque, formats 16:9, 9:16, 1:1 et 4:5.
- Voix de synthèse et sous-titres (moteurs locaux ou services activés par l'utilisateur).
- Contrôle avant rendu, images fixes du projet et du fichier rendu, rendu sans réseau (Docker ou local).
- Commande `derushly`, serveur MCP, plugin pour Claude Code et Codex, éditeur local avec notes de revue.
- Licence Apache 2.0.
