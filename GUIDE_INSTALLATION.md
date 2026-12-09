# Alerte météo exploitation : mise en service autonome

L'outil fonctionne en deux parties, toutes deux gratuites sur GitHub.

| Partie | Rôle | Où | Données clients |
|---|---|---|---|
| **L'appli** (`alerte-meteo-app`) | Tableau de bord installable sur le PC et le téléphone. Fonctionne hors ligne avec les dernières prévisions reçues. | Dépôt **public**, publié par GitHub Pages | Aucune : le fichier clients reste sur chaque appareil |
| **L'agent** (`alerte-meteo-agent`) | Analyse tous les sites toutes les 30 minutes, **même quand rien n'est ouvert**. Il envoie automatiquement les alertes (directement au client, ou à l'équipe pour validation) et, chaque matin, le point météo de tous les sites par entité. En option, il envoie aussi une notification sur le téléphone. | Dépôt **privé**, exécuté par GitHub Actions | Le fichier clients, protégé dans le dépôt privé |

L'agent charge exactement la même page que l'appli : les règles (seuils, anti-doublon, aggravation, mails) sont donc identiques.

Comptez environ 30 minutes pour l'installation.

---

## Étape 1 : créer un compte GitHub

Créez un compte gratuit sur <https://github.com/signup>. Le nom du compte apparaîtra dans l'adresse de l'appli : `https://<compte>.github.io/alerte-meteo-app/`.

## Étape 2 : publier l'appli

1. En haut à droite, cliquez sur **+**, puis **New repository**.
   - Nom : `alerte-meteo-app`.
   - Visibilité : **Public** (obligatoire pour GitHub Pages en version gratuite).
   - Cliquez sur **Create repository**.
2. Sur la page du dépôt vide, cliquez sur **uploading an existing file**.
3. Glissez **tout le contenu** du dossier `alerte-meteo-app` : `index.html`, `manifest.webmanifest`, `sw.js` et le dossier `icones`. Cliquez ensuite sur **Commit changes**.
4. Ouvrez **Settings**, puis **Pages**.
   - Dans *Source*, choisissez **Deploy from a branch**.
   - Branche : **main**, dossier : **/ (root)**.
   - Cliquez sur **Save**.
5. Après une à deux minutes, l'appli est en ligne à l'adresse `https://<compte>.github.io/alerte-meteo-app/`.

> La page est publique, mais son adresse n'est référencée nulle part. Elle ne contient **aucune donnée client**. Elle affiche le nom et les couleurs Hervé Thermique : vérifiez que cet usage convient à votre service communication.

## Étape 3 : installer l'appli sur vos appareils

| Appareil | Comment faire |
|---|---|
| **PC** (Edge ou Chrome) | Ouvrez l'adresse, puis cliquez sur **Installer l'application** en haut de la page, ou sur l'icône d'installation dans la barre d'adresse. L'appli apparaît dans le menu Démarrer. |
| **Android** (Chrome) | Ouvrez l'adresse, puis appuyez sur le menu **⋮** et sur **Installer l'application**. |
| **iPhone** (Safari) | Ouvrez l'adresse, puis touchez **Partager** (carré avec une flèche) et **Sur l'écran d'accueil**. |

Pour suivre vos sites clients sur un appareil, importez une fois le fichier clients dans l'onglet **Fichier clients**. Il reste enregistré sur cet appareil uniquement. L'appli s'ouvre ensuite sur la **Vue des sites** :

- un tableau qui croise chaque site avec chaque phénomène ; il s'affiche en cartes sur le téléphone ;
- le regroupement des sites **par entité** ou par client ;
- des filtres par niveau et par phénomène, et une recherche ;
- un clic sur un site ouvre son tableau de bord détaillé ; on passe ensuite d'un site à l'autre avec les flèches ‹ ›.

Une fois installée, l'appli s'ouvre même sans réseau. Elle affiche alors les dernières prévisions reçues, avec un bandeau « Pas de connexion ».

## Étape 4 : créer le dépôt privé de l'agent

1. Cliquez sur **+**, puis **New repository**.
   - Nom : `alerte-meteo-agent`.
   - Visibilité : **Private**.
   - Cliquez sur **Create repository**.
2. Cliquez sur **uploading an existing file**, puis glissez tout le contenu du dossier `alerte-meteo-agent`. Ne déposez pas le fichier `.env` s'il existe.
3. **Vérifiez que le dossier caché `.github` a bien été déposé.** Le dépôt doit contenir `.github/workflows/alerte-meteo.yml`.
   - Sur Mac, les dossiers commençant par un point sont masqués : appuyez sur Cmd + Maj + . dans le Finder pour les afficher.
   - Si le fichier manque, faites **Add file**, puis **Create new file**. Saisissez le chemin `.github/workflows/alerte-meteo.yml` et collez-y le contenu du fichier.
4. Remplacez `clients/clients_alertes_meteo.xlsx` par **votre** fichier clients, sous le **même nom**. Pour cela, ouvrez le dossier `clients`, cliquez sur **Add file**, puis **Upload files**.

## Étape 5 : renseigner l'envoi des mails

Dans le dépôt de l'agent, ouvrez **Settings**, puis **Secrets and variables** et **Actions**.

**Onglet Secrets** (valeurs masquées, jamais affichées) :

| Nom | Exemple Gmail | Exemple Office 365 |
|---|---|---|
| `SMTP_HOST` | `smtp.gmail.com` | `smtp.office365.com` |
| `SMTP_PORT` | `465` | `587` |
| `SMTP_USER` | votre adresse Gmail | adresse de la boîte d'envoi |
| `SMTP_PASS` | **mot de passe d'application** (voir ci-dessous) | mot de passe de la boîte |
| `MAIL_FROM` | votre adresse Gmail | adresse de la boîte d'envoi |
| `NTFY_TOPIC` | facultatif : voir l'étape 7 | |

- **Gmail** : le mot de passe habituel est refusé. Allez dans Compte Google, puis Sécurité, puis Validation en deux étapes (à activer si ce n'est pas fait). Créez ensuite un mot de passe dans **Mots de passe des applications**.
- **Office 365** : l'envoi SMTP authentifié (« SMTP AUTH ») est souvent désactivé. Demandez à la DSI de l'activer sur la boîte d'envoi.

**Onglet Variables** (valeurs visibles) :

| Nom | Valeur |
|---|---|
| `MAIL_INTERNE` | qui reçoit les alertes à valider, par exemple `vous@herve-thermique.fr, astreinte@…` (adresses séparées par des virgules) |
| `APP_URL` | l'adresse de l'appli de l'étape 2 (elle sert pour le lien « Ouvrir l'application ») |
| `ENVOI_AUTO` | **Laissez vide** (recommandé) : chaque site suit sa colonne **Envoi auto** du fichier clients. Avec `oui`, tous les mails partent directement aux clients. Avec `non`, aucun ne part directement : c'est l'interrupteur général pour tout couper. |
| `MAIL_BILAN` | Facultatif : destinataires du point météo quotidien, s'ils diffèrent de `MAIL_INTERNE`. |

## Étape 6 : tester

1. Ouvrez l'onglet **Actions**. Si GitHub le demande, autorisez les workflows.
2. Cliquez sur **Alerte météo**, puis **Run workflow**.
3. Cochez **Données météo de démonstration**, puis cliquez sur **Run workflow**.
4. Au bout d'une minute environ, vous recevez un ou plusieurs mails « [À valider] ». Le résumé du passage s'affiche aussi en cliquant sur l'exécution.
5. Relancez le workflow **sans** cocher la case : c'est l'analyse réelle. Ensuite, l'agent tourne seul toutes les 30 minutes.

> Le mode démonstration n'enregistre rien. Il n'empêche donc pas l'envoi des vraies alertes.

## Étape 7 (facultatif) : notification sur le téléphone

Les mails arrivent déjà sur le téléphone via l'appli de messagerie. Pour recevoir en plus une notification dédiée :

1. Installez l'appli gratuite **ntfy** (Play Store ou App Store).
2. Abonnez-vous à un sujet au nom **long et impossible à deviner**, par exemple `ht-alerte-7Qk29xLmPa4v`. Toute personne qui connaît ce nom peut lire les notifications : celles-ci contiennent seulement le nom du client et les phénomènes.
3. Mettez exactement le même nom dans le secret `NTFY_TOPIC`.

En touchant la notification, l'appli s'ouvre directement sur l'onglet **Alertes clients**.

---

## Mails automatiques : ce que vous réglez dans le fichier clients

| Où, dans l'Excel | Effet |
|---|---|
| Onglet **Sites**, colonne **Entité** | Regroupe les sites dans la vue d'ensemble et dans le point météo quotidien (agence, secteur, type de bâtiment…). Si la case est vide, le client sert d'entité. |
| Onglet **Sites**, colonne **Envoi auto** | **Oui** : l'alerte part directement au client, sans validation, et vous recevez une copie « [Envoyé] ». **Non** ou vide : vous recevez le mail « [À valider] » à transférer. |
| Onglet **Réglages**, **Point météo quotidien** | **Oui** : chaque matin, l'équipe reçoit la synthèse de tous les sites, regroupés par entité. |
| Onglet **Réglages**, **Heure d'envoi du point** | Heure à partir de laquelle le point est envoyé (7 h par défaut). |

Commencez avec **Envoi auto = Non** partout. Passez un client à **Oui** une fois que vous êtes à l'aise avec les mails reçus.

Le point météo du jour peut aussi être produit à la main : dans l'appli, onglet **Vue des sites**, bouton **Point météo du jour (.eml)**. Pour le tester côté agent : onglet **Actions**, **Run workflow**, puis case **Envoyer le point météo du jour maintenant**.

## Au quotidien

- **Un mail « [À valider] » arrive** : il contient le mail client prêt à partir, ainsi que les destinataires prévus. Relisez-le puis **transférez-le**, ou ouvrez l'appli pour le préparer.
- **Un mail « [Envoyé] » arrive** : l'alerte est déjà partie chez le client (site en Envoi auto). C'est une copie pour information.
- **Le point météo du jour arrive chaque matin** : la situation de tous les sites, par entité, avec les sites sans signalement résumés en une ligne.
- **Le fichier clients change** : déposez la nouvelle version dans `clients/` sur GitHub, sous le même nom. C'est possible depuis le navigateur du téléphone. Elle est prise en compte au passage suivant.
- **Une alerte déjà signalée s'aggrave** (par exemple de « à surveiller » à « risque fort ») : elle est signalée à nouveau. Sinon, une alerte n'est envoyée qu'une fois.
- **Un passage échoue** (serveur mail refusé, fichier mal rempli…) : GitHub vous envoie automatiquement un mail d'échec. Le détail se trouve dans l'onglet Actions.
- **Pour changer la fréquence** : modifiez la ligne `cron` de `.github/workflows/alerte-meteo.yml`. Par exemple, `0 * * * *` pour un passage par heure.

## Bon à savoir

- **Temps de calcul gratuit** : un dépôt privé dispose de 2 000 minutes par mois. Un passage toutes les 30 minutes en consomme environ 1 440. Si vous utilisez déjà GitHub Actions pour autre chose, passez à un passage par heure.
- **Ponctualité** : GitHub peut décaler un passage planifié de quelques minutes, voire davantage aux heures chargées. L'outil reste une aide : la **vigilance Météo-France** fait foi.
- **Appli et agent ensemble** : si l'agent est actif, servez-vous de l'onglet **Alertes clients** de l'appli seulement en complément. Chaque appareil garde son propre suivi : vous éviterez ainsi de préparer deux fois le même mail.
- **Prévisions** : l'accès gratuit à Open-Meteo est réservé à un usage non commercial. Pour un usage professionnel régulier, un abonnement Open-Meteo est à prévoir.
- **Sans GitHub, sur un PC allumé en permanence** : installez Node.js (version 22 ou plus), copiez `.env.exemple` en `.env` et remplissez-le. Programmez ensuite `lancer_agent.bat` toutes les 30 minutes dans le **Planificateur de tâches** Windows.
