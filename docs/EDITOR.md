# Éditeur local

L'éditeur est une page web servie par Derushly sur la machine (`127.0.0.1`). Il montre la vidéo, sa timeline et ses réglages, et permet de corriger un projet sans toucher au code. Il modifie le même dossier que la commande `derushly` et que les agents : ce qu'un agent change apparaît aussitôt dans la page, et inversement.

## Lancer l'éditeur

En ligne de commande :

```bash
npx derushly studio ./ma-video              # ouvre le navigateur
npx derushly studio ./ma-video --no-open    # affiche seulement le lien
npx derushly studio ./ma-video --port 4310  # port choisi (par défaut : un port libre)
```

Depuis un agent : l'outil MCP `editor_open` lance l'éditeur du projet et renvoie le lien. On peut simplement demander « ouvre l'éditeur ».

Le lien contient un jeton valable une seule fois. Pour une autre fenêtre, relancer `editor_open` ou redémarrer `studio`. `Ctrl+C` arrête l'éditeur lancé en ligne de commande ; celui d'un agent s'arrête avec le serveur MCP.

## L'écran

- **En-tête** : annuler / rétablir (`Ctrl+Z`, `Ctrl+Maj+Z` ou `Ctrl+Y`), choix du format affiché, choix de la langue affichée (quand le projet a des versions), zones sûres, état du travail en cours, **Vérifier** et **Rendre…**.
- **Aperçu** : la vidéo jouée par le lecteur HyperFrames, dans le format choisi. Le cadre pointillé montre la zone sûre du format (TikTok, Reels, Shorts, ou marges de 5 %). Les zones des notes ouvertes s'affichent pendant leur intervalle.
- **Timeline** : pistes de scènes et de clips, sous-titres et audio. Glisser un bloc le déplace (aussi d'une piste à l'autre), tirer un bord le rogne (clip, son) ou change sa durée (bloc, sous-titre). `Maj` + glisser sélectionne un intervalle et ouvre une note dessus.
- **Barre de montage**, au-dessus de la timeline :

| Commande | Touche | Effet |
| --- | --- | --- |
| Sélection / Lame | `V` / `C` | la lame coupe au clic ; `Maj` + clic coupe toutes les pistes |
| Couper | `S` | coupe au curseur le clip choisi, ou toutes les pistes si rien n'est choisi |
| Début ici / Fin ici | `I` / `O` | rogne le clip choisi jusqu'au curseur |
| Dupliquer | `Ctrl+D` | copie juste après, sur une piste libre si la place est prise |
| Fondu enchaîné | | fond le plan choisi dans le suivant de la même piste |
| décaler la suite | | rogner sans laisser de trou |
| superposer par pistes | | une piste de numéro plus élevé s'affiche au-dessus |
- **Panneaux** :

| Onglet | Contenu |
| --- | --- |
| Textes | les textes de chaque scène ; les couleurs (du kit de marque ou libres) et les images des blocs ; un champ est enregistré quand on le quitte |
| Médias | import de fichiers depuis l'ordinateur (vérifiés puis copiés dans `assets/`, avec leur licence) ; ajout d'un clip, d'une image ou d'un son à l'instant affiché ; blocs prêts à l'emploi (titre, liste, chiffre, nom, image, écran de fin) |
| Scènes | début, durée, ordre, suppression ; transitions d'entrée et de sortie ; placement (position, échelle, angle, opacité) ; pour un clip : cadrage, zoom lent, décalage, son ; durée de la vidéo ; « décaler la suite » déplace ce qui suit et change la durée de la vidéo |
| Audio | voix de synthèse depuis un texte, avec la liste des voix et un bouton « Écouter » pour entendre une voix avant de choisir ; « Changer la voix » d'une ligne générée (même texte, même place, sous-titres recalés) ; volume (gain et dB), début, durée, fondus, suppression |
| Sous-titres | création depuis les clips de voix (texte dit calé sur les pauses, ou transcription) ; texte (`*mot*` mis en valeur), début, fin ; ajout et suppression |
| Marque | kits de marque : couleurs, logos, polices, style des sous-titres ; application à la vidéo |
| Notes | nouvelle note, notes existantes avec leurs images avant / après, validation et réouverture |
| Formats | variantes 16:9, 9:16, 1:1, 4:5 : cadrage (contenir ou remplir), couleur des bandes, zone sûre |
| Langues | langue principale, versions (ajout, retrait), sens d'écriture, ce qui reste à traduire. Quand une version est affichée, les onglets Textes et Sous-titres modifient cette version et montrent le texte d'origine à côté ; l'aperçu, **Vérifier** et **Rendre…** travaillent dans cette langue |
| Rendus | fichiers produits dans `exports/` |
| Historique | versions du projet et ce qui a changé |

Chaque modification crée une version du projet, comme en ligne de commande.

Avant d'appeler un service de voix ou de transcription en ligne, la page demande confirmation : le texte ou le son part vers ce service. La première voix générée avec la voix gratuite demande aussi confirmation, car elle télécharge son modèle une fois (environ 220 Mo).

## Vérifier et rendre

**Vérifier** lance le contrôle complet (`check`) dans le format affiché et liste les erreurs et avertissements. **Rendre…** choisit la qualité et, si un intervalle est sélectionné, peut ne rendre que celui-ci. Le rendu tourne sans réseau, dans Docker s'il est prêt ; sa progression s'affiche dans l'en-tête. Un seul travail du moteur tourne à la fois.

## Notes de revue

1. Choisir l'intervalle : `Maj` + glisser sur la timeline, les champs « de » et « à », ou « ± 1 s autour » de l'instant affiché.
2. Facultatif : **Tracer une zone** puis dessiner un rectangle sur l'aperçu.
3. Écrire ce qu'il faut corriger, puis **Ajouter la note**.

L'éditeur prend alors une image du moment, jointe à la note : celle affichée si elle est dans l'intervalle, sinon celle du milieu. L'agent lit les notes ouvertes (`notes_list`), fait la correction, joint une image du résultat et marque la note traitée. La note affiche alors les deux images côte à côte : **Valider** la clôt, **Rouvrir** la renvoie à l'agent avec une explication.

## Modifications faites ailleurs

Si des fichiers générés (`index.html`, `compositions/`) ont été modifiés à la main ou dans le Studio HyperFrames, un bandeau le signale et les modifications sont bloquées. On choisit alors de garder ces changements ou de les écarter.

## Sécurité

- L'éditeur n'écoute que sur `127.0.0.1` et vérifie l'en-tête `Host` de chaque requête.
- Le lien à usage unique ouvre une session par cookie (`HttpOnly`, `SameSite=Strict`). Les modifications exigent en plus un en-tête anti-CSRF et une origine identique.
- La vidéo est servie par un second port, donc une autre origine : le code de la composition ne peut pas appeler l'interface de l'éditeur. Les fichiers `.env`, l'historique, l'état interne et `.git` ne sont jamais servis.
- Un fichier importé depuis la page arrive par le même contrôle (session, en-tête anti-CSRF, origine). Il est écrit dans un dossier temporaire, vérifié comme par `media import`, puis copié dans le projet ; il ne peut pas dépasser la taille maximale des médias.
- La page n'envoie aucune télémétrie.
