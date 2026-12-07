# Voix et transcription

Derushly produit des voix off à partir d'un texte et des sous-titres à partir d'une voix grâce à des **moteurs** (adaptateurs). Certains tournent sur la machine, d'autres envoient le texte ou le son à un service en ligne.

`derushly adapters <dossier>` (outil MCP `adapters_list`, panneau Audio de l'éditeur) dit, pour chaque moteur :

- où il tourne ;
- ce qu'il coûte ;
- ce dont il a besoin ;
- ses réglages et ses limites ;
- la licence de ce qu'il produit ;
- s'il est prêt, et sinon quoi faire.

## Moteurs

| Moteur | Fait | Où | Coût | Besoin |
| --- | --- | --- | --- | --- |
| `pauses` | sous-titres : cale **le texte dit** sur la voix (détection des pauses par FFmpeg) | local | gratuit | FFmpeg, le texte |
| `local` | **voix gratuite** (Kokoro) et transcription (whisper.cpp) du moteur HyperFrames | local | gratuit | voix : rien à installer, téléchargée une fois au premier usage (environ 220 Mo) ; transcription : moteur installé, `DERUSHLY_LOCAL_INSTALL=1` pour télécharger whisper au premier usage |
| `command` | voix et transcription par un programme de votre choix (Piper, whisper…) | local | gratuit | `DERUSHLY_TTS_COMMAND`, `DERUSHLY_TRANSCRIBE_COMMAND` |
| `openai` | voix et transcription par une API compatible OpenAI | service | facturé par le fournisseur ; gratuit avec votre propre serveur | clé `OPENAI_API_KEY` |
| `gemini` | voix et transcription par l'API Gemini | service | facturé par Google au-delà du quota gratuit | clé `GEMINI_API_KEY` |

### Les services en ligne restent éteints tant que vous ne les activez pas

`openai` et `gemini` ne s'utilisent que s'ils sont listés dans `DERUSHLY_ADAPTERS`, même quand une clé est présente.

Les clés se placent dans l'environnement ou dans le fichier `.env` du projet. Ce `.env` peut venir avec un projet reçu de quelqu'un d'autre : seuls les clés et les choix y sont lus (`DERUSHLY_ADAPTERS`, `DERUSHLY_TTS`, `DERUSHLY_TRANSCRIBE`, les clés, les modèles et voix, `DERUSHLY_PAUSE_*`). Les programmes à lancer (`DERUSHLY_*_COMMAND`, `HYPERFRAMES_PYTHON`), les adresses (`*_BASE_URL`) et les réglages d'installation (`DERUSHLY_LOCAL_*`) ne sont lus que dans **votre environnement**. Derushly les lit à chaque appel, ne les écrit jamais dans le projet, ne les affiche jamais, et `.env` est exclu des archives, des modèles et de git.

```dotenv
# ma-video/.env
DERUSHLY_ADAPTERS=gemini
GEMINI_API_KEY=...
DERUSHLY_TTS=gemini          # moteur de voix par défaut
```

Avant d'appeler un service en ligne, l'agent (MCP) et la commande (`--yes` sinon) demandent l'accord de l'utilisateur. L'éditeur le demande aussi.

### La voix gratuite

Sans moteur choisi (ni `DERUSHLY_TTS`), c'est la voix gratuite de `local` qui parle. Elle tourne sur votre machine, sans compte, sans clé et sans Python.

- **Premier usage** : elle se télécharge une fois, environ 220 Mo. Ce téléchargement comprend le modèle Kokoro-82M, son moteur ONNX Runtime et eSpeak NG, qui lit le texte en sons. La commande, l'agent et l'éditeur demandent votre accord avant, puis affichent la progression. Chaque fichier est vérifié par son empreinte. Tout se range dans le dossier de cache de Derushly : `derushly doctor` l'indique, et il suffit de supprimer ce dossier pour tout retirer.
- **Langues** : anglais américain et britannique, français, espagnol, italien, portugais du Brésil et hindi. Sans voix précisée, la langue du projet choisit la voix (`ff_siwis` en français, `af_heart` en anglais…).
- **Voix** : `--voice` en nomme une, par exemple `ff_siwis`, `af_heart`, `af_bella`, `am_adam`, `bf_emma`, `bm_george`, `ef_dora`, `if_sara`, `pf_dora` ou `hf_alpha`. La liste complète des 41 voix est dans `derushly voices`, et `derushly voice sample --voice am_adam` en fait un court extrait à écouter. Chaque voix (512 Ko) se télécharge la première fois qu'elle sert.

### Changer de voix

`derushly voice replace <dossier> vo1 --voice am_adam` (outil `voice_replace`, bouton « Changer la voix » de l'éditeur) fait redire une ligne par une autre voix :
- le texte reste celui de la ligne, lu dans sa provenance ;
- la ligne garde sa place ;
- ses sous-titres sont recalés sur la nouvelle voix, gratuitement, par détection des pauses.

L'ancien fichier reste dans le projet : annuler remet l'ancienne voix et les anciens sous-titres.
- **Licences** : la voix produite vous appartient. Kokoro est sous Apache 2.0, ONNX Runtime sous MIT et eSpeak NG sous GPL-3.0. Derushly ne les fournit pas avec son paquet : il les télécharge et les lance comme un programme à part, comme FFmpeg.

La transcription de `local` passe toujours par le moteur HyperFrames : si le moteur n'est pas installé, la liste indique que la transcription est indisponible (`unavailable`), mais la voix reste possible.

## Réglages

| Variable | Effet |
| --- | --- |
| `DERUSHLY_ADAPTERS` | moteurs à compte autorisés (`openai, gemini`) |
| `DERUSHLY_TTS`, `DERUSHLY_TRANSCRIBE` | moteur par défaut pour la voix, pour la transcription |
| `DERUSHLY_PAUSE_NOISE`, `DERUSHLY_PAUSE_MIN` | seuil de silence (`-35dB`) et pause la plus courte (`0.18` s) de `pauses` |
| `DERUSHLY_LOCAL_INSTALL`, `DERUSHLY_LOCAL_MODEL` | `local` : autoriser le téléchargement de whisper, modèle (`small`) |
| `DERUSHLY_TTS_COMMAND` | `command` : programme de voix ; `{output}` = WAV à écrire, `{voice}` ; le texte arrive sur l'entrée standard |
| `DERUSHLY_TRANSCRIBE_COMMAND` | `command` : programme de transcription ; `{input}` = WAV 16 kHz, `{output}` = fichier JSON, SRT ou VTT à écrire |
| `DERUSHLY_OPENAI_BASE_URL`, `_TTS_MODEL`, `_TRANSCRIBE_MODEL`, `_VOICE` | `openai` : adresse (tout serveur compatible), modèles, voix |
| `DERUSHLY_GEMINI_TTS_MODEL`, `DERUSHLY_GEMINI_MODEL`, `DERUSHLY_GEMINI_VOICE` | `gemini` : modèles, voix |

## Ce que Derushly en fait

- **Voix** (`derushly voice`, `voice_generate`) : un fichier `assets/vo/<id>.wav`, placé sur la timeline si un instant est donné. Sa provenance est notée dans `project.json` (`media`) : moteur, modèle, voix, texte, licence, date. Une voix de synthèse est générée par IA : dites-le là où vous publiez.
- **Sous-titres** (`derushly transcribe`, `captions_transcribe`, panneau Sous-titres de l'éditeur) :
  - chaque clip de voix est découpé puis transcrit, ou son texte est calé sur les pauses ;
  - les mots sont groupés en lignes courtes (5 mots, 34 caractères, 2,8 s au plus) ;
  - chaque ligne reste un instant après son dernier mot ;
  - les sous-titres déjà présents à ces moments sont remplacés.
  - La source est notée dans `captions.json` (`source`).
- Avec le texte, `pauses` est gratuit et fiable pour une voix seule sans musique dessous : il ne reconnaît pas les mots, il cale le texte donné.
