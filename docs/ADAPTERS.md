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
| `local` | voix (Kokoro) et transcription (whisper.cpp) du moteur HyperFrames | local | gratuit | moteur installé ; voix : Python avec `kokoro-onnx` et `soundfile` ; transcription : `DERUSHLY_LOCAL_INSTALL=1` pour télécharger whisper au premier usage |
| `command` | voix et transcription par un programme de votre choix (Piper, whisper…) | local | gratuit | `DERUSHLY_TTS_COMMAND`, `DERUSHLY_TRANSCRIBE_COMMAND` |
| `openai` | voix et transcription par une API compatible OpenAI | service | facturé par le fournisseur ; gratuit avec votre propre serveur | clé `OPENAI_API_KEY` |
| `gemini` | voix et transcription par l'API Gemini | service | facturé par Google au-delà du quota gratuit | clé `GEMINI_API_KEY` |

### Les services en ligne restent éteints tant que vous ne les activez pas

`openai` et `gemini` ne s'utilisent que s'ils sont listés dans `DERUSHLY_ADAPTERS`, même quand une clé est présente.

Les clés se placent dans l'environnement ou dans le fichier `.env` du projet. Ce `.env` peut venir avec un projet reçu de quelqu'un d'autre : seuls les clés et les choix y sont lus (`DERUSHLY_ADAPTERS`, `DERUSHLY_TTS`, `DERUSHLY_TRANSCRIBE`, les clés, les modèles et voix, `DERUSHLY_PAUSE_*`). Les programmes à lancer (`DERUSHLY_*_COMMAND`, `HYPERFRAMES_PYTHON`), les adresses (`*_BASE_URL`) et les réglages d'installation (`DERUSHLY_LOCAL_*`) ne sont lus que dans **votre environnement**. Ce `.env` peut venir avec un projet reçu de quelqu'un d'autre : seuls les clés et les choix y sont lus (`DERUSHLY_ADAPTERS`, `DERUSHLY_TTS`, `DERUSHLY_TRANSCRIBE`, les clés, les modèles et voix, `DERUSHLY_PAUSE_*`). Les programmes à lancer (`DERUSHLY_*_COMMAND`, `HYPERFRAMES_PYTHON`), les adresses (`*_BASE_URL`) et les réglages d'installation (`DERUSHLY_LOCAL_*`) ne sont lus que dans **votre environnement**. Derushly les lit à chaque appel, ne les écrit jamais dans le projet, ne les affiche jamais, et `.env` est exclu des archives, des modèles et de git.

```dotenv
# ma-video/.env
DERUSHLY_ADAPTERS=gemini
GEMINI_API_KEY=...
DERUSHLY_TTS=gemini          # moteur de voix par défaut
```

Avant d'appeler un service en ligne, l'agent (MCP) et la commande (`--yes` sinon) demandent l'accord de l'utilisateur. L'éditeur le demande aussi.

Pour `local`, Derushly vérifie qu'un Python avec `kokoro-onnx` et `soundfile` est présent : sinon la liste indique que la voix est indisponible (`unavailable`), la transcription restant possible.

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
