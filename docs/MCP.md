# Serveur MCP `derushly-mcp`

Le serveur MCP donne à un agent (Claude Code, Codex, tout client MCP) les mêmes opérations que la commande `derushly`, sous forme d'outils. Il est livré dans le plugin Derushly ; on peut aussi le déclarer à la main.

## Installation

### Avec le plugin (recommandé)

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

Le plugin contient le serveur (un seul fichier Node, `server/derushly-mcp.mjs`) et le skill `derushly`, qui dit à l'agent dans quel ordre utiliser les outils. Au premier usage, l'agent appelle `doctor` pour vérifier que le moteur de rendu est prêt. S'il ne l'est pas, `doctor` avec `fix: "local"` ou le premier `render_start` installe FFmpeg, le moteur et son navigateur, après l'accord de l'utilisateur.

### À la main

Depuis un clone compilé (`npm install && npm run build`) :

```bash
claude mcp add derushly -- node /chemin/derushly/packages/mcp/dist/main.js
codex mcp add derushly -- node /chemin/derushly/packages/mcp/dist/main.js
```

Une fois les paquets publiés sur npm, sans clone :

```bash
claude mcp add derushly -- npx -y -p @derushly/mcp derushly-mcp
codex mcp add derushly -- npx -y -p @derushly/mcp derushly-mcp
```

Options de la commande :

| Option | Effet |
| --- | --- |
| `--root <dossier>` | dossier autorisé (répétable) |
| `--docker`, `--local` | impose l'environnement de rendu (par défaut : Docker s'il est prêt, sinon local) |
| `--confirm dialog\|conversation` | façon d'obtenir l'accord de l'utilisateur (voir [Confirmations](#confirmations)) |
| `--no-browser` | `editor_open` renvoie le lien sans ouvrir le navigateur (aussi `DERUSHLY_NO_BROWSER=1`) |
| `--version` | affiche la version |

## Dossiers autorisés

Le serveur ne lit et n'écrit que dans ses dossiers autorisés, dans cet ordre de priorité :

1. les options `--root` ;
2. la variable `DERUSHLY_ROOTS` (dossiers séparés par `;` sous Windows, `:` ailleurs) ;
3. les dossiers de travail annoncés par le client MCP (*roots*) ;
4. le dossier de démarrage du serveur.

Un chemin relatif part du premier dossier autorisé. Les liens symboliques sont résolus avant la vérification : un chemin qui sort des dossiers autorisés est refusé.

## Outils

Tous les outils qui portent sur un projet prennent `project`, le dossier du projet. Chaque réponse est un objet JSON avec `ok`.

Chaque outil publie le schéma de ses entrées et, sauf `snapshot` (qui répond avec des images), le schéma de sa réponse (`outputSchema`), renvoyée aussi en contenu structuré. Le schéma de sortie liste les champs principaux ; d'autres peuvent les accompagner. La version du serveur est donnée à la connexion.

### Projet

| Outil | Effet |
| --- | --- |
| `project_create` | crée un projet dans un nouveau dossier (`project`) : depuis un modèle (`template`, `format`, `name`, `fps`) avec des fichiers (`media`, `license`), ou en important un projet HyperFrames (`source`, qui n'est pas modifié) |
| `library_list` | blocs prêts à l'emploi (et leurs variables), modèles, transitions, mouvements de clip |
| `template_save` | enregistre le projet comme modèle (`name`, `description?`, `overwrite?`) |
| `project_get` | scènes, variables (textes modifiables et valeurs), pistes audio, formats, langues (principale et versions, avec ce qui reste à traduire), notes ouvertes, dernier rendu ; `include` ajoute `captions`, `history`, `journal` |
| `project_sync` | après une modification faite ailleurs : `keep: true` la reprend, `keep: false` l'écarte (avec confirmation) |
| `history_undo`, `history_redo` | annuler, rétablir |
| `project_archive` | archive `.tar.gz` du projet dans `exports/archives/`, sans historique, rendus ni `.env` |

### Médias

| Outil | Effet |
| --- | --- |
| `media_list` | médias du projet : type réel, taille, durée ; fichiers manquants ou distants |
| `media_analyze` | analyse d'un fichier (`path`, relatif au projet) |
| `media_import` | vérifie des fichiers (`files`, dans les dossiers autorisés) et les copie dans `assets/` (ou `folder`), avec leur origine et leur licence (`license`) ; tout ou rien |

### Marque, voix, sous-titres automatiques

| Outil | Effet |
| --- | --- |
| `brand_update` | crée ou modifie un kit de marque (`id`, `name`, `colors`, `fonts`, `logos`, `captions`), l'applique (`apply`) ; `from` copie le kit d'un autre projet (son dossier ; `fromId` si son nom diffère), fichiers compris ; un nom inconnu sans contenu est refusé ; `null` retire une entrée ; `remove: true` retire le kit (avec confirmation) |
| `adapters_list` | moteurs de voix et de transcription : où ils tournent, coût, besoins, licence, prêts ou non et pourquoi (`project` pour lire son `.env`) |
| `voice_generate` | voix de synthèse depuis un texte (`text`, `adapter`, `voice`, `language`, `speed`, `id`, `start`, `volume`, `extend`) dans `assets/vo/` ; sans `adapter`, la voix gratuite locale (premier usage : téléchargement d'environ 220 Mo après confirmation, avec progression) ; un service distant demande confirmation |
| `voices_list` | voix de chaque moteur (`adapter`, `language` ; par défaut la langue du projet), avec langue, genre, voix par défaut, et si chaque moteur peut parler ici |
| `voice_sample` | court extrait d'une voix (`adapter`, `voice`, `language`), fait une fois et gardé dans le cache de Derushly, pour l'écouter avant de choisir ; renvoie le chemin et le lien `file://` |
| `voice_replace` | redit une ligne de voix avec une autre voix, un autre moteur ou une autre vitesse (`clip`, `voice`, `adapter`, `speed`, `text`, `languageVersion`, `extend`, `captions`) : même texte, même place, sous-titres recalés ; l'ancien fichier reste, `history_undo` le remet |
| `captions_transcribe` | sous-titres depuis les clips de voix, ou le son d'un clip vidéo (`clips`, `text` : un texte par clip, `adapter`, `language`, `replace`) ; une voix faite par `voice_generate` n'a pas besoin de `text` ; un service distant demande confirmation |

Avec `languageVersion` (`en`, `ar`…), `voice_generate` lit la ligne d'une version : `clip` désigne la voix de la langue principale qu'elle remplace dans cette version, et la langue de synthèse est celle de la version. `captions_transcribe` lit alors les voix de la version et écrit ses sous-titres.

### Langues

| Outil | Effet |
| --- | --- |
| `language_update` | `languages: [{ id, main?, name?, dir?, remove? }]` : `main: true` nomme la langue du projet (à faire d'abord), sinon ajoute, change ou retire une version ; `dir` force `ltr` ou `rtl` (`null` : d'après le code) |
| `translation_get` | pour une version (`language`) : tous les textes des scènes, les sous-titres avec leur minutage et les lignes de voix, à côté de la langue principale, et ce qui reste à traduire (`missing`) |
| `translation_set` | écrit les textes (`texts: [{ scene, variable, index?, value }]`) et les sous-titres (`captions: [{ id, text, start?, duration? }]`) d'une version, en une seule version du projet ; `replaceCaptions: true` repart de zéro |

L'agent traduit tout en une passe : `translation_get`, puis un seul `translation_set`, puis la voix et les sous-titres de la version. La langue principale n'est jamais modifiée.

Voir [ADAPTERS.md](ADAPTERS.md) pour les moteurs et [PROJECT_FORMAT.md](PROJECT_FORMAT.md#kits-de-marque) pour les kits.

### Scènes, textes, audio, sous-titres

| Outil | Effet |
| --- | --- |
| `variables_set` | change des textes : `values: [{ scene, variable, index?, value }]`, une seule version |
| `scene_create` | ajoute un clip vidéo ou image (`media: { src, mediaStart?, fit?, volume?, muted?, motion? }`), un bloc prêt à l'emploi (`component: "library:<id>"`), ou une scène copiée d'une autre (`from`) ou d'un composant du projet, avec ses textes (`params`) et ses transitions (`transitionIn`, `transitionOut`) ; `extend: true` allonge la vidéo si besoin |
| `scene_update` | `start`, `duration`, `shorten`, `lengthen`, `track`, `before` / `after`, `transitionIn` / `transitionOut` (`null` retire), `media` (champs du clip, `null` retire), `transform` (`{ x, y, scale, rotation, opacity }`, `null` remet en place), `ripple`, `extend` |
| `clip_edit` | montage : `action` = `split` (`id`, `at`), `trim` (`id`, `in`, `out`, `ripple`), `duplicate` (`id`, `at`, `track`, `extend`), `crossfade` (`id`, `duration`) ou `layering` (`tracks` / `default`) ; mêmes règles que la commande (voir [CLI.md](CLI.md#montage)) |
| `scene_delete` | supprime une scène (avec confirmation) |
| `timeline_update` | `duration` (durée de la vidéo), `audio: [{ src?, id \| role, volume, start, duration, mediaStart, fadeIn, fadeOut, track, extend, remove }]` (avec `src` : ajoute un clip), `captions: [{ id?, text, start, duration, remove }]` et `variants: [{ id, preset?, width?, height?, fit?, background?, safeZone?, remove? }]` ; tout ou rien : si une modification échoue, celles déjà faites dans le même appel sont annulées |

Transitions : `{ type, duration? }` avec `type` parmi `fade`, `wipe-left|right|up|down`, `slide-left|right|up|down`, `iris`, `zoom`, `blur` (0,4 s par défaut). `scene_create` accepte aussi `transform`. Un clip vidéo est muet sauf si `volume` est donné ; une image reste 3 s par défaut ; `motion` (`zoom-in`, `zoom-out`) ajoute un zoom lent.

`volume` accepte un gain (`0.5`) ou une variation en décibels (`"-6dB"`). `ripple: true` décale tout ce qui suit.

`variants` ajoute, change ou retire un format, avec les mêmes règles que `derushly variant set` (voir [CLI.md](CLI.md#formats)). `background: null` ou `safeZone: null` retire l'option.

### Notes de revue

Les notes viennent en général de l'éditeur, où l'utilisateur les place sur un intervalle et, au besoin, sur une zone de l'image. L'agent les traite, joint une image du résultat, puis l'utilisateur valide ou rouvre la note dans l'éditeur.

| Outil | Effet |
| --- | --- |
| `notes_list` | notes (ouvertes par défaut) avec les scènes, sous-titres et pistes qu'elles recouvrent (`targets`), la zone de l'image (`region`), le format affiché (`format`) et l'image du moment (`snapshot`) |
| `note_add` | nouvelle note sur un intervalle (`from`, `to`, `text`, `region?`) |
| `note_resolve` | marque une note traitée, avec ce qui a été changé et, de préférence, une image du résultat (`snapshot`, enregistrée comme `resolutionSnapshot`) |

### Contrôle et rendu

| Outil | Effet |
| --- | --- |
| `check` | contrôles de Derushly et de HyperFrames ; `static: true` pour les seuls contrôles sans navigateur |
| `format` (sur `check`, `snapshot`, `preview_generate`, `render_start`) | travaille dans une variante (`1x1`…) ; par défaut, le format principal |
| `language` (sur les mêmes outils) | travaille dans une version de langue (`en`, `ar`…), combinable avec `format` ; `check` signale alors ce qui n'est pas traduit et les caractères absents de la police de la marque (`missing_glyphs`) |
| `snapshot` | images aux instants `at` (8 au plus), renvoyées comme images dans la réponse |
| `preview_generate` | aperçu en qualité brouillon d'un intervalle (`start`, `end`), sans confirmation |
| `render_start` | rendu final (avec confirmation). Au premier rendu local, la question annonce le téléchargement de ce qui manque (FFmpeg, moteur, navigateur) ; `render_status` en donne alors l'avancement dans `setup` |
| `render_status` | état du rendu en cours ou du dernier rendu |
| `export_get` | rendus produits : chemin, URL `file:`, taille, dimensions, durée |
| `reference_study` | lit une vidéo d'exemple (`file`, dans les dossiers autorisés ; pas d'adresse web) et renvoie son format, sa durée, son rythme (plans, coupes par minute, durées), ses couleurs principales (`palette`) et ses petites couleurs vives (`accents` : un logo, un bouton) et des images clés (`frames`, 6 par défaut, 12 au plus) comme images. La vidéo est seulement lue : jamais copiée dans un projet ni rendue. Non proposé par la version hébergée |
| `export_frames` | images d'un fichier rendu (`file`, tel que `export_get` le donne) aux instants `at` (8 au plus), extraites par FFmpeg en quelques secondes et renvoyées comme images ; enregistrées dans `exports/frames/`. `snapshot` montre le projet, `export_frames` le fichier |
| `editor_open` | lance l'éditeur local du projet et renvoie un lien d'ouverture à usage unique ; un second appel réutilise l'éditeur et donne un nouveau lien. `open: false` n'ouvre pas le navigateur. L'éditeur s'arrête avec le serveur |
| `doctor` | état de la machine ; `fix: "local"` installe ce qui manque (FFmpeg, moteur, navigateur), `fix: "docker"` construit l'image (avec confirmation, progression envoyée au client) |

## Rendus en arrière-plan

`render_start` et `preview_generate` attendent au plus 40 secondes. Si le rendu n'est pas fini, ils répondent `state: "running"` avec la progression ; l'agent appelle ensuite `render_status`, qui attend lui aussi jusqu'à 40 secondes. Aucun appel ne dépasse ainsi le délai par défaut de Codex (60 s).

Un seul travail moteur tourne à la fois. Les contrôles, les images et les installations attendent leur tour. Un rendu ou un aperçu, qui dure plusieurs minutes, refuse les autres demandes au moteur (`code: "exists"`) jusqu'à sa fin.

## Confirmations

`render_start`, `scene_delete`, `project_sync` avec `keep: false` et `doctor` avec `fix` demandent l'accord de l'utilisateur :

- si le client sait afficher une demande (*elicitation* MCP, comme Claude Code), l'utilisateur répond dans une boîte de dialogue ;
- sinon l'outil répond `code: "usage"` et indique qu'il faut demander à l'utilisateur. L'agent rappelle l'outil avec `confirmed: true` seulement après un accord explicite dans la conversation.

Certains clients refusent d'office toutes les demandes quand personne ne peut y répondre (`codex exec`, intégration continue). Dans ce cas, lancer le serveur avec `--confirm conversation` ou `DERUSHLY_CONFIRM=conversation` : il n'ouvre plus de boîte de dialogue et accepte `confirmed: true`, que l'agent ne doit passer qu'après un accord donné dans la conversation. Par exemple, pour Codex :

```bash
codex exec -c 'mcp_servers.derushly.env={DERUSHLY_CONFIRM="conversation"}' "..."
```

Les outils portent les annotations MCP `readOnlyHint` et `destructiveHint`, que les clients utilisent pour leurs propres règles d'approbation.

## Erreurs

Une erreur revient avec `isError` et un objet `{ ok: false, code, error }`. `error` est écrit pour l'agent : il nomme les valeurs valides (identifiants de scènes, variables, tailles de listes). Codes : `invalid`, `not_found`, `exists`, `usage`, `drift`, `engine`, `timeout`, `internal`, et `quota` sur la version hébergée (stockage, projets, rendus ou travaux simultanés : le message dit lequel).

`drift` signale que les fichiers générés ont été modifiés ailleurs (Studio HyperFrames ou à la main) : il faut choisir entre `project_sync` avec `keep: true` ou `keep: false`.

## Journal

Chaque modification est écrite dans `.derushly/journal.jsonl` avec son auteur : `mcp:<nom du client>` (le nom que le client donne à la connexion), `cli` pour la commande `derushly`, `library` pour un appel direct à `@derushly/core`.

## Variables d'environnement

| Variable | Effet |
| --- | --- |
| `DERUSHLY_ROOTS` | dossiers autorisés |
| `DERUSHLY_CONFIRM` | `dialog` (par défaut) ou `conversation` |
| `DERUSHLY_HOME` | dossier du cache (moteurs installés, modèles enregistrés) |
| `DERUSHLY_ADAPTERS`, `DERUSHLY_TTS`, `DERUSHLY_TRANSCRIBE`… | moteurs de voix et de transcription : voir [ADAPTERS.md](ADAPTERS.md) |
| `DERUSHLY_FFMPEG`, `DERUSHLY_FFPROBE` | chemins de `ffmpeg` et `ffprobe` |
