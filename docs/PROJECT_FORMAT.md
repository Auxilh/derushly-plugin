# Format d'un projet Derushly (schéma 1.0)

Un projet est un dossier. Derushly est la source de vérité pour `project.json`, `captions.json` et `notes.json`. Il en génère les fichiers HyperFrames (`index.html`, valeurs des compositions) que le moteur rend.

```text
mon-projet/
  project.json          composition, scènes, pistes audio
  captions.json         sous-titres
  notes.json            notes de revue (créé à la première note)
  index.html            timeline HyperFrames, générée
  compositions/*.html   composants des scènes
  assets/ ...           médias
  .derushly/            état interne
    shell.html, captions.template.html   gabarits de génération
    build.json          empreintes des fichiers générés (détection des modifications faites ailleurs)
    journal.jsonl       une ligne JSON par opération
    render.json         état du dernier rendu
  .history/             versions, pour undo / redo (ignoré par git)
  exports/              rendus et images fixes (ignoré par git)
```

Tous les chemins sont relatifs au dossier du projet. Les chemins absolus, `..` et les URL sont refusés.

## project.json

```json
{
  "schema": "1.0",
  "id": "ma-pub",
  "name": "ma-pub",
  "engine": { "name": "hyperframes", "version": "0.9.102" },
  "composition": { "id": "main", "width": 1080, "height": 1920, "fps": 30, "duration": 29.5 },
  "scenes": [ ... ],
  "audio": [ ... ],
  "variants": [ ... ],
  "language": "fr",
  "languages": [ ... ]
}
```

`engine.version` est une version exacte : le rendu utilise toujours cette version de HyperFrames.

### Scènes

```json
{
  "id": "endcard",
  "component": "compositions/endcard.html",
  "start": 24,
  "duration": 5.5,
  "track": 1,
  "variables": [
    { "id": "e-btn", "type": "string", "label": "e-btn", "default": "Commencer gratuitement", "mode": "text" },
    { "id": "o-l", "type": "list", "label": "o-l",
      "items": [ { "id": "o-l1", "default": "monitors *gratuits* à vie", "mode": "rich", "tag": "em" },
                 { "id": "o-l2", "default": "de Pro *offerts*", "mode": "rich", "tag": "em" } ] }
  ],
  "params": { "e-btn": "Essayer gratuitement" }
}
```

- **`variables`** : les textes modifiables du composant. `default` est le texte d'origine.
  - Le `mode` décrit comment le texte est écrit dans l'élément : `text` (texte simple), `words` ou `chars` (découpé pour les animations), `lead` (premier nœud de texte), `rich` (mots en valeur `*mot*`, balise `tag`).
- **Listes** (`type: "list"`) : elles regroupent des textes répétés numérotés (`night-t-1`, `night-t-2`…). Leur valeur est un tableau de longueur fixe, car le balisage et les animations sont écrits pour ce nombre d'éléments.
- **`params`** : seulement les valeurs qui diffèrent de l'origine. Pour une liste : un tableau complet.
- **Scène de sous-titres** : elle porte `"captions": "captions.json"` et dure autant que la composition.
- **Variables de couleur et d'image** : `type: "color"` (valeur CSS, ou `brand.<nom>` pour une couleur du kit appliqué ; `property` = la variable CSS qu'elle règle) et `type: "media"` (chemin d'une image du projet).
- **Transitions** : `transitionIn`, `transitionOut` = `{ "type": "fade", "duration": 0.4 }`. Types : `fade`, `wipe-left`, `wipe-right`, `wipe-up`, `wipe-down`, `slide-left`, `slide-right`, `slide-up`, `slide-down`, `iris`, `zoom`, `blur`. La durée ne dépasse pas celle de la scène ; la scène de sous-titres n'en a pas.

- **Placement** : `transform` = `{ "x": 30, "y": 22, "scale": 0.32, "rotation": 6, "opacity": 0.95 }`, chaque champ facultatif. `x`, `y` : décalage du centre en % du cadre (±200) ; `scale` : 0,05 à 10 ; `rotation` : ±360 degrés ; `opacity` : 0 à 1. La scène de sous-titres n'en a pas.
- **Superposition** : avec `composition.layering: "tracks"` (projets créés par Derushly), une piste de numéro plus élevé s'affiche au-dessus. Sans ce champ (projets importés), l'ordre des scènes est gardé et les clips sont dessous.

#### Clips

Une scène peut être un clip vidéo ou image au lieu d'un composant :

```json
{ "id": "clip1", "media": { "src": "assets/video/alerte.mp4", "mediaStart": 0.5, "fit": "cover", "volume": 0.8, "motion": "zoom-in" },
  "start": 0, "duration": 3, "track": 0, "transitionIn": { "type": "fade", "duration": 0.3 } }
```

| Champ | Sens |
| --- | --- |
| `src` | vidéo (`.mp4`, `.mov`, `.webm`, `.m4v`) ou image du projet |
| `mediaStart` | vidéo : point de départ dans le fichier |
| `fit` | `cover` (par défaut) : remplit le cadre ; `contain` : image entière, bandes unies ; `blur` : image entière sur une copie floutée d'elle-même qui remplit le cadre (choisi seul quand la forme de l'image est très différente de celle du cadre) |
| `volume`, `muted` | vidéo : le son n'est joué que si `volume` est donné (gain de 0 à 4) |
| `motion` | `zoom-in` ou `zoom-out` : zoom lent pendant le clip |

L'ordre d'affichage suit `composition.layering` (ci-dessus). Un clip n'a pas de variables.

### Formats

`composition` décrit le format principal. `composition.safeZone` (facultatif) choisit la zone sûre que `check` lui applique.

`variants` (facultatif) déclare d'autres formats pour les mêmes scènes :

```json
{ "id": "1x1", "width": 1080, "height": 1080, "fit": "contain", "background": "#101010", "safeZone": "standard" }
```

| Champ | Sens |
| --- | --- |
| `id` | nom du format : un préréglage (`16x9`, `9x16`, `1x1`, `4x5`) ou un nom libre |
| `width`, `height` | taille de l'image rendue |
| `fit` | `contain` (par défaut) : scènes entières, centrées, avec des bandes ; `cover` : le cadre est rempli, les bords rognés |
| `background` | couleur des bandes en `contain` ; sans elle, les bandes montrent le fond de la vidéo |
| `safeZone` | `tiktok`, `reels`, `shorts`, `standard` (marges de 5 %) ou `off` ; sans elle, la zone par défaut du moteur |

Une variante n'a pas de fichiers à elle : ils sont calculés au moment du contrôle, de l'image ou du rendu, à partir de ceux du format principal.

- La taille de la racine est changée.
- Les blocs prêts à l'emploi et la piste de sous-titres intégrée sont remis en page pour le cadre de la variante, avec les mêmes textes : `compositions/<bloc>@<variante>.html`. Seuls ceux qui n'ont pas été modifiés à la main le sont.
- Les clips remplissent le nouveau cadre selon leur `fit`.
- Les autres scènes sont mises à l'échelle (`fit`, `background`). Le placement (`transform`) suit : les décalages restent proportionnels au contenu.

### Langues

`language` (facultatif) est le code de la langue du projet tel qu'il est dans le dossier : `fr`, `en`, `ar`, `pt-br`… `dir` (facultatif) force le sens d'écriture, `ltr` ou `rtl` ; sans lui, il découle du code (arabe, hébreu, persan, ourdou… s'écrivent de droite à gauche). Quand l'un des deux est donné, `index.html` porte `lang` et `dir` sur sa balise `<html>`.

`languages` (facultatif) déclare des versions dans d'autres langues. Une version garde le montage (scènes, durées, formats) et a ses propres textes, sous-titres et voix :

```json
{
  "id": "ar",
  "name": "Arabe",
  "texts": { "hook": { "title-headline": "رسالتك *هنا*" }, "points": { "bullets-item": ["…", "…", "…"] } },
  "captions": [ { "id": "cap1", "start": 0.5, "duration": 1.5, "text": "مرحبا *بالجميع*" } ],
  "audio": { "vo1": { "src": "assets/vo/vo1-ar.wav", "duration": 3.2 } }
}
```

| Champ | Sens |
| --- | --- |
| `id` | code de la langue, différent de `language` |
| `dir` | sens d'écriture, si le code ne suffit pas |
| `texts` | par scène, la valeur de chaque variable dans cette langue (même forme que `params`) ; une variable absente garde la valeur de la langue principale |
| `captions` | les sous-titres de cette langue, avec leur propre minutage ; sans eux, la version n'affiche pas de sous-titres |
| `audio` | par piste audio de la langue principale, le fichier joué à sa place (la voix lue dans cette langue) et sa durée |

Comme une variante, une version n'a pas de fichiers à elle : `index.html`, la piste de sous-titres et les compositions dont les textes changent sont calculés au moment du contrôle, de l'image ou du rendu. Une version se combine avec un format. Le fichier rendu porte le code de la langue : `<id>-v<version>-ar-16x9.mp4`.

Supprimer une scène ou une piste audio retire aussi ce que les versions en disaient.

### Pistes audio

```json
{ "id": "bgm", "src": "assets/bgm/bed-62s.mp3", "role": "music", "start": 0, "duration": 29.5,
  "mediaStart": 30.5, "volume": 0.11, "fadeIn": 0.6, "fadeOut": 1.2, "track": 4 }
```

| Champ | Sens |
| --- | --- |
| `role` | `voice`, `music`, `sfx` ou `audio` |
| `mediaStart` | point de départ dans le fichier |
| `volume` | gain linéaire, de 0 à 4 |
| `fadeIn`, `fadeOut` | durées des fondus, chacune au plus la durée de la piste |

### Marque, origine des médias, modèle

```json
"brand": "acme",
"media": {
  "assets/video/alerte.mp4": { "origin": "import", "from": "alerte.mp4", "license": "propriété Acme", "created": "2026-11-28T10:00:00Z" },
  "assets/vo/vo1.wav": { "origin": "tts", "adapter": "gemini", "model": "…", "voice": "Kore", "text": "…", "license": "…", "created": "…" }
},
"template": "ad"
```

- `brand` : le kit de marque appliqué (voir plus bas).
- `media` : d'où vient chaque fichier importé ou généré (`import`, `tts`, `brand`), avec sa licence.
- `template` : le modèle de départ.

## Kits de marque

`brands/<id>/kit.json`, avec ses fichiers dans `brands/<id>/fonts/` et `brands/<id>/logos/` :

```json
{
  "schema": "1.0", "id": "acme", "name": "Acme",
  "colors": { "primary": "#2fd29f", "background": "#0a0e14", "text": "#e8edf3", "accent": "#f05d5d" },
  "fonts": { "heading": { "file": "fonts/satoshi-variable.woff2", "family": "Satoshi" } },
  "logos": { "main": "logos/logo.svg" },
  "captions": { "highlight": "brand.primary", "position": "bottom", "uppercase": false }
}
```

Le kit appliqué est écrit dans `index.html` sous forme de variables CSS :

- `--brand-<couleur>` ;
- pour chaque couleur, celles qui se lisent dessus : `--brand-on-<couleur>` (texte : la couleur `text` ou `background` du kit si elle se lit, sinon blanc ou presque noir), `--brand-accent-on-<couleur>` (l'accent s'il se voit, sinon une autre couleur du kit, sinon celle du texte) et `--brand-on-accent-on-<couleur>` (texte sur cet accent). Une variable de couleur les prend comme les autres (`brand.on-primary`) ; les titres sur une couleur du kit des modèles s'en servent ;
- `--brand-font-<rôle>` (avec son `@font-face`) : les titres prennent `heading` (ou `display`), le reste `body` ;
- `--brand-logo-<nom>` ;
- `--brand-caption-*`.

Les blocs prêts à l'emploi et les sous-titres les utilisent. `captions` règle :

- `color`, `highlight`, `background` : couleur CSS ou couleur du kit ;
- `font` : un rôle ;
- `size` ;
- `position` : `bottom`, `middle` ou `top` ;
- `uppercase`.

Le kit fait partie de l'historique : annuler une modification du kit la défait.

## captions.json

```json
{
  "scene": "captions", "component": "compositions/captions.html",
  "wordClass": "w", "accentClass": "a",
  "cuePattern": "<div id=\"{{ID}}\" class=\"cap clip\" data-start=\"{{START}}\" ...>{{WORDS}}</div>",
  "cues": [ { "id": "cap1", "start": 0.27, "duration": 1.5, "text": "Trois heures du matin." } ]
}
```

`cuePattern` est le balisage d'un sous-titre, relevé à l'import. Les mots sont séparés par des espaces ; `*mot*` ou `*plusieurs mots*` reçoivent la classe d'accent (la ponctuation collée, `*matin*.`, reste dans le mot). Un passage coupé entre deux sous-titres reste mis en valeur dans chacun.

Un projet créé depuis un modèle a la piste de sous-titres intégrée, stylée par le kit de marque. Quand les sous-titres viennent de la voix, `source` dit comment :

```json
"source": { "adapter": "pauses", "model": "silencedetect", "audio": "assets/vo/voix-1.wav, assets/vo/voix-2.wav", "created": "…", "license": "…" }
```

## notes.json

```json
{ "schema": "1.0", "notes": [
  { "id": "n1", "from": 24, "to": 26, "region": { "x": 0, "y": 1400, "w": 1080, "h": 300 },
    "text": "Bouton trop bas", "status": "done", "resolution": "remonté de 120 px",
    "format": "1x1", "snapshot": "exports/snapshots/v3-…/frame-00-at-24s.png",
    "resolutionSnapshot": "exports/snapshots/v4-…/frame-00-at-24s.png",
    "projectVersion": 3, "created": "2026-11-28T10:00:00.000Z" } ] }
```

| Statut | Sens |
| --- | --- |
| `open` | à traiter |
| `done` | traitée, avec `resolution` |
| `validated` | acceptée par l'utilisateur |

| Champ | Sens |
| --- | --- |
| `region` | zone de l'image, en pixels du format principal (facultatif) |
| `format` | variante affichée quand la note a été posée (absent : format principal) |
| `snapshot` | image du moment tel que l'utilisateur l'a vu, prise à la création de la note |
| `resolutionSnapshot` | image du résultat, jointe par l'agent quand il traite la note |
| `projectVersion` | version du projet au moment de la note |

Une note rouverte repasse à `open`, avec la raison ajoutée au texte.

## Règles de validité

Les chemins (composants, médias, audio, sous-titres) sont relatifs au dossier du projet et y restent : chemin absolu, `..`, `\`, URL ou lien qui sort du dossier font refuser le projet.

Toute modification est validée avant d'être écrite ; l'écriture est atomique.

- **Identifiants** : uniques.
- **Durées** : strictement positives (arrondies au millième).
- **Timeline** : rien ne dépasse la fin de la composition.
- **Variables** : seules les variables déclarées acceptent une valeur, et une liste garde sa longueur.
- **Sous-titres et notes** : à l'intérieur de la vidéo.
- **Langues** : codes valides et uniques ; les textes d'une version suivent les mêmes règles que les variables ; ses sous-titres et ses voix restent dans la vidéo.

## Modifications faites ailleurs

Les fichiers générés peuvent être modifiés dans le Studio HyperFrames ou à la main. `build.json` garde leurs empreintes. Tant qu'une différence existe, les commandes qui modifient le projet sont refusées avec le code `drift` :

- `derushly sync` reprend dans le projet les changements de timeline, de textes et de sous-titres ;
- `derushly build --force` les écarte.

## Migration

Un projet au format précédent (schéma 0.1, dossier `.mvi/`) est mis à jour à la première ouverture :

- le dossier `.mvi/` est renommé `.derushly/` ;
- le champ `name` est ajouté ;
- les textes répétés sont regroupés en listes.

Cette migration ne modifie pas les compositions.

Les champs `language`, `dir` et `languages` sont facultatifs : un projet 1.0 qui ne les a pas s'ouvre sans changement.

Indépendamment, les compositions générées par une version antérieure de Derushly sont mises à jour à la régénération suivante : le préambule qui lit les variables d'une scène consulte désormais les valeurs écrites dans la page (`data-variable-values`, puis les valeurs par défaut déclarées). L'aperçu de l'éditeur affiche ainsi les textes modifiés dès le chargement ; le rendu n'en change pas.
