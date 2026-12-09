# Changements

## 0.2.1 (9 décembre 2026)

- Vidéo de forme différente du cadre : une vidéo de téléphone verticale dans une vidéo horizontale, ou un enregistrement d'écran horizontal dans une vidéo verticale, est montrée en entier sur un fond fait d'elle-même, floutée (`fit: "blur"`), au lieu d'être rognée. Les modèles et `scene add` le choisissent seuls ; un format décliné (9:16 d'une vidéo 16:9) aussi, pour les vidéos sans cadrage choisi. Le contrôle ne signale plus cette copie comme un doublon.
- Sous-titres de la personne filmée : `captions_transcribe` (et `transcribe --clips`) lit aussi le son d'un clip vidéo, par exemple l'interview d'un témoignage. Sans voix dans le projet, les vidéos dont le son est actif sont lues.
- Sous-titres d'une voix générée : le texte donné à `voice_generate` sert directement, il n'est plus à redonner.
- Coupure des sous-titres : les lignes se coupent après une virgule ou avant une préposition, plus après un petit mot (« à », « de », « tout ») ni au milieu d'un passage mis en valeur, et un mot ne reste plus seul sur une ligne.
- Titre : la taille du titre, la taille et la graisse de la ligne du dessous se règlent (`title-headline-size`, `title-sub-size`, `title-sub-weight`) ; la ligne du dessous est un peu plus grande et moins fine par défaut. Nouvelles vidéos seulement.
- Kit de marque réutilisable : `brand_update` avec `from` (le dossier d'un autre projet) copie son kit, fichiers compris ; en ligne de commande, `brand set … --from`. Un nom de kit inconnu sans couleur, police ni logo est refusé au lieu de créer un kit vide.
- Témoignage : la citation reste 4,5 s à l'écran, le temps de la lire.
- Éditeur : le formulaire de note se vide dès l'ajout ; changer les temps d'une note montre ce moment dans l'aperçu, pour tracer la zone sur la bonne image ; une note ajoutée pendant la capture d'une autre reçoit son image ensuite ; les couleurs calculées du kit (`brand.on-accent`…) ne s'affichent plus « pas dans le kit » ; cadrage « entière sur fond flou » pour les clips.
- Le contrôle ne signale plus le fichier des sous-titres comme trop chargé (`timeline_track_too_dense`).

- Sous-titres : un passage de plusieurs mots (`*une seule alerte*`) est mis en valeur ; avant, ses astérisques s'affichaient. Un passage coupé entre deux sous-titres reste mis en valeur dans les deux.
- Voix gratuite : dans un projet sans langue déclarée, elle lit la ligne dans la langue où elle est écrite (français, anglais, espagnol, italien, portugais, hindi) au lieu d'une voix anglaise ; la langue retenue est indiquée.
- Bandeau nom (modèles témoignage et tutoriel) : placé au-dessus des sous-titres, en vertical comme en horizontal ; ils ne se chevauchent plus.
- Titres sur une couleur de la marque (modèles pub, témoignage, produit, story, tutoriel) : leur texte, leur mot en valeur et leur étiquette prennent des couleurs qui se lisent sur ce fond ; avant, une couleur principale claire rendait le titre illisible et un accent de la même couleur invisible. Le kit fournit ces couleurs (`brand.on-<couleur>`, `brand.accent-on-<couleur>`). Le texte du bouton de fin se lit sur sa couleur.
- Première image : le message de la scène qui ouvre la vidéo (le titre, le chiffre, le logo…) est à l'écran dès 0 s, car la première image sert de vignette sur les réseaux ; le reste de la scène entre en animation et l'ensemble grandit lentement, pour que l'ouverture ne reste pas figée.
- Police des titres : une police nommée `display` dans le kit (comme le disait la skill) est bien utilisée pour les titres ; avant, ils restaient en Inter. Une police se donne aussi par son seul fichier (`fonts: { heading: "Satoshi.woff2" }`).
- Modèle tutoriel : une capture ou une vidéo de forme très différente de la vidéo (une capture d'écran horizontale dans une vidéo verticale) est montrée en entier au lieu d'être rognée ; en vertical, elle monte vers le haut pour laisser le bandeau de l'étape et les sous-titres en dessous.
- Vidéos de référence : `accents` donne les petites couleurs vives qu'oublient les couleurs principales (un logo, un bouton).
- `timeline_update` : raccourcir la vidéo et y ramener des sons dans le même appel fonctionne (la durée plus courte s'applique après les déplacements).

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
