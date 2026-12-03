# Commande `derushly`

`derushly <commande> ...` — `npx derushly` sans argument affiche la liste complète.

## Conventions

- **Sortie** : un seul objet JSON sur la sortie standard.
  - Succès : `{ "ok": true, ... }`.
  - Échec : `{ "ok": false, "code": "...", "error": "...", "errors"?: [...], "drift"?: [...] }`.
- **Messages de progression** (rendu, installation) : sur la sortie d'erreur, jamais mêlés au JSON.
- **Code de sortie** : `0` succès, `1` erreur ou contrôle échoué (`ok: false`), `2` usage incorrect.
- **Codes d'erreur** :

| Code | Sens |
| --- | --- |
| `invalid` | modification refusée : le projet serait invalide (le message dit quoi corriger) |
| `drift` | des fichiers générés ont été modifiés ailleurs : `sync` pour garder, `build --force` pour écarter |
| `not_found` | projet, scène, piste, note ou moteur introuvable |
| `exists` | la cible existe déjà |
| `usage` | arguments incorrects |
| `engine` | HyperFrames a échoué (la fin de sa sortie est jointe) |
| `timeout` | délai dépassé |
| `quota` | quota du compte atteint (version hébergée seulement) |
| `internal` | erreur inattendue |

- **Options** : une option que la commande ne connaît pas est refusée (code `usage`, sortie `2`) avant toute action ; le message liste les options valides.
- **Valeurs** : les durées et les instants sont en secondes. La virgule décimale est acceptée (`--shorten 0,5`).
- **Versions** : chaque modification crée une version du projet (`version` dans la réponse). `undo` et `redo` naviguent entre elles.

## Projet

| Commande | Effet |
| --- | --- |
| `create <dossier> [--template blank\|ad\|<modèle>] [--format 9x16\|16x9\|1x1\|4x5] [--name n] [--fps n] [--license "..."] [fichier ...]` | nouveau projet depuis un modèle ; les fichiers donnés sont vérifiés et copiés dans `assets/` (le modèle `ad` en fait des clips) |
| `templates` | modèles intégrés et enregistrés |
| `template save <dossier> <nom> [--description "..."] [--force]` | enregistre le projet comme modèle (sans historique, notes, rendus ni `.env`) |
| `library` | blocs prêts à l'emploi et leurs variables, modèles, transitions, mouvements |
| `import <dossier-hyperframes> <dossier>` | importe un projet HyperFrames ; le dossier source n'est pas modifié, les fichiers `.env` ne sont jamais copiés |
| `info <dossier>` | scènes, pistes audio, sous-titres et notes d'un coup d'œil |
| `build <dossier> [--force]` | régénère les fichiers HyperFrames ; `--force` écarte les modifications faites ailleurs |
| `sync <dossier>` | reprend dans le projet les modifications faites dans le Studio ou à la main |
| `undo`, `redo`, `history`, `journal` `<dossier>` | annuler, rétablir, versions, journal des opérations (`--limit n` pour `history` et `journal`) |
| `archive <dossier>` | archive `.tar.gz` dans `exports/archives/`, sans historique, rendus ni `.env` |

Le journal indique l'auteur de chaque opération : `cli`, `mcp:<client>` pour un agent passant par le serveur MCP, `library` pour un appel direct à la bibliothèque.

Un projet créé par une version plus ancienne de Derushly est mis à jour automatiquement à la première ouverture.

## Textes des scènes

```bash
derushly vars <dossier>
derushly set <dossier> <scène>.<variable>=<valeur> ...
```

- `set` accepte plusieurs affectations dans une seule commande, qui forment une seule version.
- **Listes** (textes répétés : notifications, puces) :
  - `night.night-t[2]=Texte` remplace un élément (numéroté à partir de 1) ;
  - `night.night-t=["a","b","c"]` remplace tous les éléments ; il en faut exactement autant qu'à l'origine.
- **Mise en valeur** : dans les textes riches, `*mot*` met le mot en valeur.

## Scènes, audio, sous-titres

```text
scene add <dossier> <id> --from <scène> | --component <fichier> --start s --duration s [--track n] [--ripple]
          [variable=valeur ...]
scene update <dossier> <id> [--start s] [--duration s | --shorten s | --lengthen s] [--track n] [--ripple]
scene remove <dossier> <id> [--ripple]
scene move <dossier> <id> --before <id> | --after <id>
audio set <dossier> <id> | --role music|voice|sfx [--volume 0.5|-6dB] [--start s] [--duration s]
          [--media-start s] [--fade-in s] [--fade-out s]
audio remove <dossier> <id>
caption set <dossier> <id> [--text "un *mot*"] [--start s] [--duration s]
caption add <dossier> --start s --duration s --text "..."
caption remove <dossier> <id>
```

`scene add` copie le composant, le format et les textes d'une scène existante (`--from`), puis applique les affectations données (`titre="Nouveau titre"`).

`--ripple` décale tout ce qui suit la scène : scènes, voix, effets sonores et sous-titres. La durée totale s'ajuste ; la musique est raccourcie, ou prolongée si elle allait jusqu'à la fin. Quand la scène raccourcit, ce qui commence dans la partie coupée et déborde sur la suite (une voix qui démarre juste avant la scène suivante) avance aussi ; ce qui tient entièrement dans la partie coupée ne bouge pas.

## Modèles, médias, clips et transitions

```text
create <dossier> --template ad --format 9x16 [--license "..."] clip1.mp4 clip2.mp4 photo.png
media import <dossier> <fichier> ... [--license "..."] [--folder assets/vo]
scene add <dossier> <id> --media <assets/...> --start s [--duration s] [--media-start s] [--fit cover|contain]
          [--volume 0..1] [--motion zoom-in|zoom-out] [--transition-in t] [--transition-out t] [--extend]
scene add <dossier> <id> --component library:<bloc> --start s [--duration s] [variable=valeur ...]
scene update <dossier> <id> [--transition-in t|none] [--transition-out t|none] [--src f] [--media-start s]
          [--fit cover|contain] [--volume v|none] [--motion zoom-in|zoom-out|none] [--extend]
          placement (add et update) : [--x %] [--y %] [--scale n] [--rotation deg] [--opacity 0..1] [--reset-transform]
audio add <dossier> <assets/fichier> --start s [--id x] [--role voice|music|sfx] [--duration s] [--media-start s]
          [--volume v] [--fade-in s] [--fade-out s] [--track n] [--extend]
duration <dossier> <secondes>
```

- **`media import`** vérifie chaque fichier avant de le copier : type réel lu dans le contenu (un `.png` qui est un GIF est refusé), taille, durée, image ou son présents, SVG sans script. Les fichiers vont dans `assets/video`, `assets/images`, `assets/audio` ou `assets/fonts` (ou `--folder`), avec un nom sûr ; une copie identique déjà présente est réutilisée. L'origine et la licence sont notées dans `project.json` (`media`). Tout ou rien.
- **Clips** : une vidéo ou une image du projet, placée sur une piste. Une vidéo dure par défaut ce qu'il reste du fichier et reste muette sans `--volume` ; une image dure 3 s. `--motion` ajoute un zoom lent.
- **Blocs prêts à l'emploi** (`library:title`, `bullets`, `stat`, `picture`, `lower-third`, `endcard`) : leur fichier est ajouté au projet et ils prennent les couleurs, polices et logo du kit de marque appliqué.
- **Transitions** : `fade`, `wipe-left|right|up|down`, `slide-left|right|up|down`, `iris`, `zoom`, `blur`, avec une durée facultative (`fade:0.4`, 0,4 s par défaut).
- **`--extend`** allonge la vidéo quand l'élément finit après elle (sinon c'est refusé). `duration` change la durée de la vidéo ; la musique qui allait jusqu'à la fin suit.
- **Rôle d'un son** : sans `--role`, il se déduit du dossier (`vo/`, `music/`, `sfx/`) ou du nom (`voix-1.wav`, `musique.mp3`). Une musique plus longue que la vidéo est coupée à la fin ; un autre son trop long est refusé (donner `--role music`, `--duration` ou `--extend`).
- **Modèle `ad`** : les vidéos et images données deviennent des plans, dans l'ordre ; un fichier nommé `logo…` est importé sans être placé (il va dans le kit de marque).

## Kits de marque

```text
brand show <dossier>
brand set <dossier> <id> [--name "..."] [--apply] [color.<nom>=<css>] [font.<rôle>=<fichier>] [family.<rôle>="Nom"]
          [logo.<nom>=<fichier>] [caption.color|highlight|background|font|size|position|uppercase=<valeur>]
brand apply <dossier> <id>|none
brand remove <dossier> <id>
```

Un kit vit dans `brands/<id>/` (`kit.json`, polices, logos). Appliqué, il fournit aux blocs et aux sous-titres ses couleurs (`primary`, `background`, `text`, `accent`…), ses polices (`display`, `body`) et son logo (`main`). Une valeur vide retire l'entrée (`color.accent=`). Une variable de couleur accepte `brand.<nom>`.

```bash
derushly brand set ./pub acme --apply color.primary=#2fd29f color.background=#0a0e14 \
  font.display=./Satoshi.woff2 logo.main=./logo.svg caption.highlight=brand.primary
```

## Voix et sous-titres automatiques

```text
adapters [<dossier>]
voice <dossier> --text "..." | --text-file f [--adapter id] [--voice v] [--language fr] [--speed n] [--id x]
      [--start s] [--volume v] [--extend] [--yes]
transcribe <dossier> [--clips vo1,vo2] [--text "..." | --text-file f] [--adapter id] [--language fr] [--keep] [--yes]
```

- `voice` écrit `assets/vo/<id>.wav` et le place à `--start`.
- `transcribe` crée les sous-titres à partir des clips de voix.
  - Avec le texte dit, la détection des pauses le cale gratuitement.
  - Avec `--text-file`, le fichier contient un paragraphe par clip.
  - `--keep` refuse de remplacer des sous-titres existants.
- Un service en ligne demande confirmation, sauf avec `--yes`.

Moteurs, clés et réglages : [ADAPTERS.md](ADAPTERS.md).

## Notes de revue

```text
notes <dossier> [--status open|done|validated]
note add <dossier> --from s --to s [--region x,y,w,h] "texte"
note resolve <dossier> <id> "ce qui a été changé" [--snapshot exports/snapshots/x.png]
note validate <dossier> <id>
note reopen <dossier> <id> ["pourquoi"]
```

Chaque note indique les scènes, sous-titres et pistes qu'elle recouvre. Une note placée depuis l'éditeur porte aussi une image du moment (`snapshot`) et le format affiché (`format`).

## Formats

Un format décline les mêmes scènes dans un autre cadre : textes, durées, audio et sous-titres restent communs.

```text
formats <dossier>
variant set <dossier> <id> [--preset 16x9|9x16|1x1|4x5 | --width n --height n] [--fit contain|cover]
            [--background <couleur css>|none] [--safe-zone tiktok|reels|shorts|standard|off|none]
variant remove <dossier> <id>
```

- `formats` liste le format principal (celui du projet HyperFrames) puis les variantes.
- `<id>` : un préréglage (`16x9`, `9x16`, `1x1`, `4x5`), dont la taille est alors déduite, ou un nom libre avec `--width` et `--height`.
- `--fit contain` (par défaut) garde les scènes entières et laisse des bandes ; `cover` remplit le cadre et rogne les bords.
- `--background` colore les bandes ; sans couleur, elles montrent le fond de la vidéo. `none` retire l'option.
- `--safe-zone` choisit la zone sûre que `check` applique à ce format. Sur le format principal, seule cette option peut changer.
- `check`, `snapshot` et `render` prennent `--variant <id>` pour travailler dans ce format. Le rendu d'une variante s'appelle `exports/<id>-v<version>-<format>.mp4`.

## Montage

```text
split <dossier> <id> --at s                       coupe un clip ou un son en deux
trim <dossier> <id> [--in s] [--out s] [--ripple]  nouveaux points d'entrée et de sortie
duplicate <dossier> <id> [--at s] [--track n] [--extend]
crossfade <dossier> <scène> [--duration s]        fondu vers la scène suivante de la même piste
layering <dossier> tracks|default                 ordre d'affichage
```

`<id>` est un clip, une scène ou un clip audio. Les temps sont ceux de la vidéo.

- **`split`** : la seconde partie reprend le fichier là où la première s'arrête ; l'entrée reste sur la première, la sortie sur la seconde. Un bloc (composant) ne se coupe pas : son animation recommencerait.
- **`trim`** : déplacer le point d'entrée d'une vidéo ou d'un son déplace aussi la lecture du fichier, l'image restante ne change pas. Avec `--ripple`, aucun trou : ce qui suit avance ou recule.
- **`duplicate`** : la copie suit l'original, sauf `--at`.
- **`crossfade`** : la première scène est prolongée sous l'entrée en fondu de la suivante ; la durée de la vidéo ne change pas.
- **`layering tracks`** : une piste de numéro plus élevé s'affiche au-dessus (réglage des projets créés par Derushly). `default` : les clips sont sous les scènes (projets importés).
- **Placement** : `--x`, `--y` décalent le centre (% du cadre), `--scale` 0,35 fait une incrustation, `--rotation` en degrés, `--opacity`.

## Éditeur

```text
studio <dossier> [--port n] [--no-open]
```

Lance l'éditeur local et l'ouvre dans le navigateur (`--no-open` affiche seulement le lien). La réponse JSON donne le lien d'ouverture, valable une fois. `Ctrl+C` arrête l'éditeur. Voir [EDITOR.md](EDITOR.md).

## Contrôle et rendu

| Commande | Effet |
| --- | --- |
| `media <dossier>` | liste les médias, vérifie type réel, taille, durée ; signale fichiers manquants et distants |
| `check <dossier> [--at s,s] [--static] [--variant id]` | contrôles de Derushly puis de HyperFrames ; `--static` sans lancer le moteur |
| `snapshot <dossier> --at s[,s...] [--out chemin] [--variant id]` | images PNG dans `exports/snapshots/`, plus une planche contact |
| `render <dossier> [--yes] [--quality draft\|standard\|high] [--start s --end s] [--output exports/x.mp4] [--timeout min] [--force] [--variant id]` | rendu MP4 ; `--start`/`--end` rendent un extrait, `--variant` un autre format |
| `render-status <dossier>` | état du dernier rendu (en cours, terminé, échoué, progression) |
| `frames <dossier> <exports/x.mp4> --at s[,s...] [--out chemin]` | images PNG d'un fichier rendu, extraites par FFmpeg, dans `exports/frames/` |
| `doctor [--fix [--docker]] [--engine x.y.z]` | état de la machine ; `--fix` installe le moteur local, `--fix --docker` construit l'image |

### Ce que contrôle `check`

- **Projet** : validité de `project.json`, fichiers générés modifiés ailleurs, moments d'une demi-seconde ou plus sans scène ni clip à l'écran (`empty_frame`).
- **Médias** : présence, type réel, taille et durée maximales.
- **Réseau** : fichiers chargés depuis Internet (seuls les fichiers GSAP fournis avec HyperFrames sont acceptés).
- **Code** : `Date.now()`, `new Date()`, `Math.random()`, `fetch`, `XMLHttpRequest`, `WebSocket`.
- **HyperFrames** : lint, erreurs d'exécution, mise en page et zones sûres (TikTok, Reels, Shorts, ou celle choisie pour le format), animation, contraste, taille des textes, audio.

Chaque constat a une gravité (`error` ou `warning`), une source, un code, un message et, quand c'est possible, le fichier, l'élément, l'instant et une piste de correction. `ok` vaut `true` s'il n'y a aucune erreur.

### Rendu

- **Confirmation** : `render` demande confirmation dans un terminal. Un agent passe `--yes` après avoir obtenu l'accord de l'utilisateur.
- **Refus** : le rendu est refusé tant que le contrôle sans moteur trouve des erreurs. `--force` passe outre.
- **Fichier** : `exports/<id>-v<version>.mp4`, `exports/<id>-v<version>-<format>.mp4` pour une variante, avec `-preview-<début>-<fin>s` en plus pour un extrait.
- **Un seul rendu à la fois** par projet : un deuxième rendu est refusé tant que le premier tourne.
- **Progression** : affichée sur la sortie d'erreur et écrite dans `.derushly/render.json`.
- **Réponse** : décrit le fichier produit. `mismatches` liste les écarts avec le projet (dimensions, durée, absence d'audio) ; `ok` est `false` s'il y en a.

### Isolation

`--docker` ou `--local` choisit l'environnement. Par défaut : Docker s'il est prêt, sinon local.

| | Docker (recommandé) | Local |
| --- | --- | --- |
| Réseau | aucun (`--network none`) | bloqué pour le moteur et pour le navigateur |
| Projet | monté en lecture seule | copie temporaire, sans `.env`, historique ni exports |
| Privilèges | aucun, CPU et mémoire limités | ceux de l'utilisateur |

Dans les deux cas, la télémétrie de HyperFrames est coupée et aucune installation automatique n'a lieu pendant un rendu.

## Variables d'environnement

| Variable | Effet |
| --- | --- |
| `DERUSHLY_HOME` | dossier du cache (moteurs installés, modèles enregistrés dans `templates/`) |
| `DERUSHLY_FFMPEG` | chemin de `ffmpeg` |
| `DERUSHLY_ADAPTERS`, `DERUSHLY_TTS`, `DERUSHLY_TRANSCRIBE`… | moteurs de voix et de transcription : voir [ADAPTERS.md](ADAPTERS.md) |
| `DERUSHLY_FFPROBE` | chemin de `ffprobe` |
| `DERUSHLY_ENGINE_TESTS` | `docker`, `local` ou `docker,local` : lance aussi les tests de rendu réels |
