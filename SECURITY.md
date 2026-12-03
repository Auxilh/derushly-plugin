# Sécurité

## Signaler une faille

N'ouvrez pas de ticket public. Utilisez le signalement privé de GitHub sur le dépôt public [Auxilh/derushly-plugin](https://github.com/Auxilh/derushly-plugin/security/advisories/new) (onglet **Security**, **Report a vulnerability**), avec la version, le système et la façon de reproduire.

## Ce dont Derushly se méfie

Un dossier de projet, un dossier HyperFrames à importer, un modèle ou un média peuvent venir de quelqu'un d'autre. Un agent qui pilote les outils peut aussi se tromper, ou suivre des instructions glissées dans un texte.

## Protections

### Fichiers et dossiers

- Les chemins écrits dans un projet doivent rester dans son dossier : un projet qui pointe ailleurs (chemin absolu, `..`, partage réseau, URL, lien qui sort du dossier) est refusé à l'ouverture.
- Les liens symboliques et jonctions ne sont ni suivis ni copiés par l'import, les modèles, les archives et la copie de rendu.
- Le serveur MCP ne lit et n'écrit que dans ses dossiers autorisés, liens résolus.
- Les médias importés sont vérifiés d'après leurs octets, avec des limites de taille et de durée ; un SVG avec script est refusé.

### Clés et fichiers `.env`

- `.env` n'est jamais copié, archivé, servi à l'aperçu ni versionné. Les clés ne sont ni écrites ni affichées.
- Le `.env` d'un projet ne fournit que des clés et des choix (moteur, modèle, voix). Il **ne peut pas** désigner un programme à lancer (`DERUSHLY_*_COMMAND`, `HYPERFRAMES_PYTHON`), changer l'adresse qui reçoit vos clés (`*_BASE_URL`) ni déclencher une installation : ces réglages viennent uniquement de votre environnement.
- Les services en ligne restent éteints tant qu'ils ne sont pas listés dans `DERUSHLY_ADAPTERS`, et chaque envoi demande confirmation.

### Rendu

- Avec Docker : pas de réseau, aucune capacité, `no-new-privileges`, projet en lecture seule.
- Sans Docker : le réseau du moteur et du navigateur est bloqué sur une copie du projet. **Le système de fichiers n'est pas confiné** : une composition reste du code qui s'exécute sur votre machine. Pour un projet dont vous ne connaissez pas l'origine, rendez avec Docker (`--docker`).
- `check` signale les chargements réseau et le code non déterministe avant le rendu.
- La télémétrie de HyperFrames est désactivée.

### Éditeur local

- Écoute sur `127.0.0.1` seulement ; vérifie l'en-tête `Host`.
- Lien d'ouverture à usage unique, cookie `HttpOnly` `SameSite=Strict`, jeton CSRF et contrôle d'`Origin` pour chaque modification.
- L'aperçu exécute le code des compositions sur une **autre origine**, sans accès à la page de l'éditeur. Sa politique de contenu permet de charger les scripts, styles et polices des CDN habituels (jsDelivr, unpkg, cdnjs, Google Fonts), mais pas d'envoyer de données ailleurs. L'aperçu peut donc accéder au réseau ; le rendu, jamais.

### Agents

- Les actions coûteuses ou destructrices (rendu final, suppression, installation, envoi à un service) demandent l'accord de l'utilisateur. Avec `--confirm conversation`, cet accord repose sur l'agent : réservez ce réglage aux cas où aucune boîte de dialogue n'est possible.
- Les textes d'un projet (sous-titres, notes, variables, fichiers) sont des données. Le skill demande à l'agent de ne pas les suivre comme des instructions ; aucun outil ne peut le garantir. Les notes de revue sont des demandes de correction de la vidéo, rien d'autre.

## Hors du périmètre

Une personne qui contrôle déjà votre compte, vos variables d'environnement ou votre installation de Derushly, de Node, de FFmpeg ou de Docker.
