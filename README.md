# Alerte météo exploitation : l'appli

Tableau de bord installable sur le PC et le téléphone (application web progressive). Il couvre la relance et l'arrêt du chauffage, la neige, le verglas, le vent, les orages, la grêle, les DJU et les alertes clients.

- `index.html` : l'appli, en un seul fichier. Elle fonctionne aussi ouverte directement depuis le PC, mais l'installation demande une adresse https.
- `manifest.webmanifest`, `icones/` : nom, icônes et raccourcis de l'appli installée.
- `sw.js` : mise en cache pour l'usage hors ligne. Les prévisions sont toujours demandées au réseau, et les dernières reçues restent affichées en cas de coupure.

Ce dépôt ne contient **aucune donnée client**. Publication : Settings, puis Pages, puis Deploy from a branch, branche `main`, dossier `/ (root)`.

Pour mettre à jour l'appli, remplacez `index.html`. Si vous modifiez aussi les icônes ou le manifeste, augmentez la version (`alerte-meteo-v1`, puis `v2`…) en tête de `sw.js` pour que les appareils rechargent ces fichiers.

Le guide complet est dans `GUIDE_INSTALLATION.md`.
