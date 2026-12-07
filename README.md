# Derushly

Derushly est un outil de montage vidéo fait pour être piloté par les agents de code (Claude Code, Codex, tout client MCP) comme par un humain en ligne de commande.

La vidéo est écrite en HTML avec [HyperFrames](https://hyperframes.heygen.com). Derushly part de vos médias (clips, images, logo, voix off, musique) et d'un modèle, ou d'un projet HyperFrames existant. Il en fait un projet que l'on modifie par des commandes simples : changer un texte, ajouter un clip ou une transition, appliquer une marque, générer une voix, caler les sous-titres, raccourcir une scène, baisser la musique. Il vérifie le résultat puis rend un MP4, sans accès au réseau.

## Ce que fait Derushly

- **Création à partir de médias** : un modèle place vos clips et images et construit la vidéo autour : publicité (`ad`), témoignage client (`testimonial`), annonce de produit (`product`), story en chapitres (`story`) ou tutoriel en étapes (`tutorial`). Chacun finit sur un écran avec logo et appel à l'action.
  - Les fichiers sont vérifiés avant d'entrer dans le projet (vrai type, taille, durée, image et son) ; leur origine et leur licence sont notées.
  - On peut enregistrer un projet comme modèle et repartir de lui.
  - **Vidéo de référence** : donnez une vidéo d'exemple, l'agent en lit le format, le rythme des plans, les couleurs et quelques images clés pour s'en inspirer. Elle n'entre pas dans le projet.
- **Montage** : clips vidéo et images (cadrage, zoom lent, son), blocs prêts à l'emploi (titre, liste, chiffre, nom, image, écran de fin), transitions (fondu, volets, glissés, iris, zoom, flou, fondu enchaîné), voix, musique et effets.
- **Timeline multi-pistes** : couper, rogner, dupliquer, superposer (incrustations), placer librement (position, échelle, angle, opacité).
- **Kits de marque** : couleurs, polices, logos et style des sous-titres, appliqués à toute la vidéo.
- **Voix et sous-titres** :
  - voix de synthèse à partir d'un texte, avec une voix gratuite qui tourne sur votre machine sans compte ni clé (anglais, français, espagnol, italien, portugais, hindi), ou un service en ligne ;
  - sous-titres calés sur la voix, gratuitement à partir du texte dit, ou par transcription.
  - Moteurs locaux ou services en ligne (OpenAI, Gemini…), éteints tant qu'on ne les active pas ; les clés restent dans `.env`.
- **Import** d'un projet HyperFrames existant.
  - Produit un `project.json` lisible : scènes, pistes audio, sous-titres, notes.
  - Repère les textes de chaque scène et en fait des variables modifiables, y compris des listes.
- **Édition** par commandes.
  - Textes des scènes, durée et ordre des scènes (avec décalage de la suite si on le demande), volume et fondus des pistes audio (`-6dB` accepté), sous-titres.
  - Chaque opération est validée avant d'être écrite.
  - L'historique permet d'annuler et de rétablir (`undo` / `redo`), et un journal garde la trace des modifications.
- **Allers-retours avec le Studio HyperFrames.** Une modification faite à la main ou dans le Studio est détectée. Elle est soit reprise dans le projet (`sync`), soit écartée (`build --force`) : jamais écrasée sans le dire.
- **Éditeur local** dans le navigateur : aperçu de la vidéo, timeline de montage (lame, rognage, raccourcis clavier), textes, sous-titres, audio, formats, rendus. On corrige un texte ou un sous-titre et on relance le rendu sans toucher au code.
- **Notes de revue** placées sur un intervalle de temps et, au besoin, une zone de l'image, avec un cycle ouverte → traitée → validée. L'éditeur montre l'image avant et après la correction faite par l'agent.
- **Formats** : la même vidéo en 16:9, 9:16, 1:1 ou 4:5, avec la zone sûre de chaque plateforme.
- **Langues** : la même vidéo dans d'autres langues, dans le même projet. Chaque version a ses textes, ses sous-titres et sa voix ; l'agent reçoit tous les textes à traduire d'un coup. L'arabe et l'hébreu s'affichent de droite à gauche, et le contrôle signale les caractères que la police de la marque ne sait pas dessiner.
- **Contrôle avant rendu**
  - Médias manquants, type réel des fichiers et durées.
  - Fichiers chargés depuis Internet, code non déterministe (`Date.now`, `Math.random`, `fetch`).
  - Vérifications de HyperFrames : erreurs d'exécution, mise en page, zones sûres TikTok, Reels et Shorts, contraste.
- **Rendu isolé**
  - Dans une image Docker sans réseau, sans privilèges et avec le projet en lecture seule.
  - Sans Docker, sur une copie du projet, avec le réseau bloqué pour le moteur et le navigateur.
  - Le fichier produit est vérifié (dimensions, durée, présence de l'audio).
- **Images fixes** (`snapshot`) à des instants donnés, pour vérifier visuellement une modification.
- **Pilotage par un agent** : un serveur MCP et un plugin pour Claude Code et Codex. Les actions coûteuses ou destructrices (rendu final, suppression d'une scène) demandent l'accord de l'utilisateur, et le serveur ne touche qu'aux dossiers autorisés.

Toutes les commandes écrivent un objet JSON sur la sortie standard (`{ "ok": true, ... }` ou `{ "ok": false, "code", "error" }`). Un agent peut ainsi enchaîner les étapes et corriger ses erreurs sans analyser du texte libre.

## Prérequis

| Dépendance | Rôle | Obligatoire |
| --- | --- | --- |
| Node.js 22 ou plus | exécuter Derushly | oui |
| FFmpeg (avec `ffprobe`) | analyser les médias, vérifier le rendu, rendre sans Docker | fourni : téléchargé à l'installation npm, ou au premier rendu ; un FFmpeg déjà installé est utilisé |
| Docker | rendu isolé (recommandé) | non : sinon rendu local |
| HyperFrames 0.9.102 | moteur de rendu, version épinglée | installé au premier rendu, ou par `derushly doctor --fix` |

Seul Node.js est à installer soi-même. FFmpeg, le moteur et le navigateur de rendu se téléchargent une seule fois (environ 320 Mo en tout), avec une barre de progression : FFmpeg à l'installation par npm, le reste au premier rendu, après votre accord (ou d'un coup avec `derushly doctor --fix`). Ils sont installés dans le cache de Derushly (`%LOCALAPPDATA%\derushly` sous Windows, `~/.cache/derushly` ailleurs ; `DERUSHLY_HOME` pour le changer). Ils ne touchent pas au projet.

## Installation

### Pour un agent (plugin)

Claude Code :

```text
/plugin marketplace add Auxilh/derushly-plugin
/plugin install derushly@derushly
```

Codex :

```bash
codex plugin marketplace add Auxilh/derushly-plugin
codex plugin add derushly@derushly
```

Le plugin apporte le serveur MCP de Derushly et un skill qui indique à l'agent comment l'utiliser. Il faut Node.js 22 ; au premier usage, l'agent vérifie la machine (`doctor`) et propose d'installer ce qui manque (FFmpeg, moteur et navigateur de rendu), sinon le premier rendu s'en charge après votre accord. Il suffit ensuite de demander, par exemple : « Dans ma vidéo, remplace "Commencer" par "Essayer", raccourcis la fin d'une demi-seconde, baisse la musique et rends le MP4. », ou « Fais une pub verticale avec ces clips, notre logo et cette voix off, sous-titrée, aux couleurs de la marque. » L'agent peut aussi ouvrir l'éditeur (« ouvre l'éditeur ») et traiter les notes que vous y laissez.

Détail des outils, des confirmations et des dossiers autorisés : [docs/MCP.md](docs/MCP.md).

### En ligne de commande

```bash
npm install -g derushly
```

Il faut Node.js 22 ; FFmpeg est téléchargé à l'installation s'il manque. Sans installation globale, `npx derushly …` télécharge la commande à la volée ; c'est la forme utilisée dans les exemples ci-dessous.

Puis préparer le rendu (une seule fois, avec réseau) :

```bash
npx derushly doctor --fix            # FFmpeg, moteur HyperFrames et navigateur, pour le rendu local
npx derushly doctor --fix --docker   # image Docker de rendu isolé
npx derushly doctor                  # état de la machine
```

Un projet reçu de quelqu'un d'autre contient du code (les compositions) : rendez-le avec Docker. Voir [SECURITY.md](SECURITY.md).

## Utilisation

```bash
# créer une pub verticale à partir de médias, à la marque, avec voix, musique et sous-titres
npx derushly create ./pub --template ad --format 9x16 --license "propriété Acme" clip1.mp4 clip2.mp4 capture.png
npx derushly brand set ./pub acme --apply color.primary=#2fd29f color.background=#0a0e14 \
  font.display=./Satoshi.woff2 logo.main=./logo.svg caption.highlight=brand.primary
npx derushly set ./pub "hook.title-headline=Trois heures du matin. *11 alertes.*"
npx derushly media import ./pub voix-1.wav --folder assets/vo
npx derushly media import ./pub musique.mp3 --folder assets/music
npx derushly audio add ./pub assets/vo/voix-1.wav --start 0.3
npx derushly audio add ./pub assets/music/musique.mp3 --start 0 --volume 0.2
npx derushly transcribe ./pub --text "Trois heures du matin. Onze alertes… et aucune explication."
npx derushly scene add ./pub detail --media assets/images/capture.png --start 6 --transition-in iris
# incruster la capture en petit, puis couper un plan en deux
npx derushly scene update ./pub detail --scale 0.4 --x 25 --y 20
npx derushly split ./pub clip1 --at 1.5

# importer un projet HyperFrames
npx derushly import ./ma-video-hyperframes ./ma-video

# voir et modifier les textes
npx derushly vars ./ma-video
npx derushly set ./ma-video "endcard.e-btn=Essayer gratuitement"

# raccourcir une scène de 0,5 s en décalant la suite, baisser la musique
npx derushly scene update ./ma-video endcard --shorten 0.5 --ripple
npx derushly audio set ./ma-video --role music --volume -6dB

# ouvrir l'éditeur dans le navigateur
npx derushly studio ./ma-video

# décliner la vidéo en carré, et en anglais
npx derushly variant set ./ma-video 1x1
npx derushly lang set ./ma-video fr --main
npx derushly lang set ./ma-video en
npx derushly lang texts ./ma-video en        # tous les textes à traduire
npx derushly lang translate ./ma-video en --file traduction.json

# vérifier, regarder, rendre
npx derushly check ./ma-video
npx derushly snapshot ./ma-video --at 27
npx derushly render ./ma-video            # demande confirmation ; --yes pour un agent
npx derushly render ./ma-video --variant 1x1
npx derushly render ./ma-video --lang en
```

La vidéo est écrite dans `ma-video/exports/`. `npx derushly` sans argument affiche toutes les commandes ; elles sont décrites dans [docs/CLI.md](docs/CLI.md), l'éditeur dans [docs/EDITOR.md](docs/EDITOR.md), les moteurs de voix et de transcription dans [docs/ADAPTERS.md](docs/ADAPTERS.md).

## Structure d'un projet

| Fichier | Contenu |
| --- | --- |
| `project.json` | composition, scènes et valeurs de leurs variables, pistes audio |
| `captions.json` | sous-titres |
| `notes.json` | notes de revue |
| `assets/` | médias importés ou générés (vidéos, images, sons, polices) |
| `brands/` | kits de marque (couleurs, polices, logos) |
| `.env` | clés des services de voix et de transcription (jamais copié, archivé ni versionné) |
| `index.html`, `compositions/` | fichiers HyperFrames, régénérés par Derushly |
| `.derushly/` | état interne : gabarits, empreintes, journal, état du dernier rendu |
| `.history/`, `exports/` | historique d'annulation et rendus (ignorés par git) |

## Dépannage

| Problème | Que faire |
| --- | --- |
| `doctor` signale `ffmpeg` ou `ffprobe` manquant | `npx derushly doctor --fix` le télécharge (Windows x64, macOS, Linux x64 et arm64) ; sinon installer FFmpeg (`winget install Gyan.FFmpeg`, `brew install ffmpeg`, `apt install ffmpeg`) et rouvrir le terminal et l'agent, ou indiquer leurs chemins dans `DERUSHLY_FFMPEG` et `DERUSHLY_FFPROBE` |
| « no render engine ready » | `npx derushly doctor --fix` (local) ou `--fix --docker` ; l'agent peut aussi le faire avec `doctor` |
| Docker installé mais non détecté | démarrer Docker Desktop (ou le service), puis relancer `doctor` |
| Sous Linux, le navigateur local ne démarre pas | installer les bibliothèques de Chromium (`apt install libnss3 libgbm1 libasound2 libatk-bridge2.0-0 libxkbcommon0 libxcomposite1 libxdamage1 libxrandr2 libpango-1.0-0 libcairo2 libcups2 libdrm2`), ou rendre avec Docker |
| L'agent ne voit pas les outils `derushly` | vérifier `node --version` (22 ou plus), puis `claude mcp list` ou `codex mcp list` et relancer l'agent |
| Le rendu est refusé avec « confirm » sous `codex exec` | voir [Confirmations](docs/MCP.md#confirmations) |
| `drift` : fichiers modifiés hors de Derushly | `npx derushly sync <dossier>` pour garder la modification, `build <dossier> --force` pour l'écarter |
| `check` signale un chargement réseau | copier le fichier dans `assets/` et le référencer localement : le rendu n'a pas de réseau |

## Signaler un problème

Bugs et demandes : [tickets](https://github.com/Auxilh/derushly-plugin/issues). Failles de sécurité : voir [SECURITY.md](SECURITY.md).

## Licence

Derushly est publié sous licence [Apache 2.0](LICENSE). Le Dockerfile de rendu (dans `@derushly/core`) dérive de celui de HyperFrames (Apache-2.0, HeyGen). Les licences des logiciels inclus dans le plugin sont dans [plugin/server/THIRD_PARTY_NOTICES.md](plugin/server/THIRD_PARTY_NOTICES.md).

L'image de rendu est construite sur votre machine : elle télécharge Chromium et un FFmpeg (GPL) sous leurs propres licences ; Derushly ne les distribue pas. De même, sans FFmpeg sur la machine, Derushly télécharge une version statique de FFmpeg 6.1.1 (GPL, publiée par le projet ffmpeg-static, vérifiée par empreinte SHA-256) dans son cache, avec sa licence ; il l'exécute comme un programme séparé. `DERUSHLY_SKIP_FFMPEG=1` empêche ce téléchargement à l'installation.
