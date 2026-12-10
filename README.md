# RGAA Helper – bundle portable

Teste l'analyse d'accessibilité RGAA depuis un tableau de bord web. Tout tourne dans un conteneur (Docker ou Podman), sur ton ordinateur.

## Guide rapide

### 1. Installer (une seule fois)

1. Installer et lancer [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Télécharger ce dépôt (bouton vert **Code** > **Download ZIP**), puis le dézipper.

### 2. Démarrer

- **Windows** : double-cliquer sur **`start.bat`**.
- **macOS, Linux** : dans un terminal, dans le dossier dézippé, lancer `./start.sh`.

La fenêtre affiche une **adresse** et un **jeton**. Le premier démarrage télécharge l'outil (environ 1,5 Go) :
compter quelques minutes.

### 3. Se connecter

Ouvrir **http://localhost:38080**, coller le **jeton**, puis **Se connecter**.

### 4. Lancer une analyse

Cliquer sur **Nouvelle analyse**, puis remplir :

| Champ | Exemple |
| --- | --- |
| **Adresse du site** | `https://mon-site.fr` ou `http://localhost:4200` |
| **Pages à analyser** | `/`, `/contact`… (**Ajouter une page à analyser** pour en mettre plusieurs) |
| **Connexion** (si le site demande de se connecter) | cocher la case, puis indiquer la page de connexion, l'identifiant et le mot de passe d'un **compte de test** |

Cliquer sur **Lancer l'analyse**. On peut fermer l'onglet : l'analyse continue, et se retrouve dans **Analyses**.

### 5. Lire les résultats

- **Synthèse** : le nombre d'erreurs, de points à vérifier, et les critères à contrôler à la main.
- **Résultats** : chaque problème, avec sa page, l'élément en cause et une capture d'écran.
- **Rapports** : à télécharger en HTML (à partager), CSV (Excel) ou JSON.

### 6. Arrêter

Dans un terminal, dans le dossier dézippé : `docker compose down`.

### En cas de problème

| Message ou symptôme | Solution |
| --- | --- |
| « Docker n'est pas démarré » | Lancer Docker Desktop, attendre qu'il soit prêt, puis relancer le script. |
| « Jeton refusé » | Recopier le jeton affiché par le script, sans espace autour. |
| « l'ordinateur ne répond pas sur le port… » | Vérifier que le site est bien lancé. Sous macOS, relancer `./start.sh` (voir [Sites en `localhost`](#analyser-un-site-lancé-sur-cet-ordinateur-localhost)). |
| « Connexion impossible (scénario « login »…) » | Vérifier la page de connexion, l'identifiant et le mot de passe ; sinon ouvrir **Réglages avancés de la connexion**. |
| « Sites limités à… » à la fin du lancement | Le fichier `.env` limite les sites analysables : suivre la consigne affichée. |

---

## Pour aller plus loin

### Analyser un site lancé sur cet ordinateur (`localhost`)

Un site en développement (`http://localhost:4200`, `http://localhost:3000`…) s'analyse tel quel : écrire
`localhost` dans l'adresse du site. RGAA Helper relaie ces adresses vers l'ordinateur qui fait tourner le
conteneur, sans rien changer à l'adresse vue par le site (cookies, redirections et en-têtes restent ceux de
`localhost`). Le projet analysé n'a rien à modifier.

Sous macOS, beaucoup de serveurs de développement (Angular, Vite…) n'écoutent qu'en IPv6, sur `::1`, qu'un
conteneur ne peut pas joindre. Si Node.js est installé, `start.sh` lance aussi un petit relais
(`host-relay.mjs`) qui repère ces serveurs et les rend joignables : rien à faire. Le relais s'arrête tout seul
avec le tableau de bord ; son journal est dans `host-relay.log`. Après un redémarrage de l'ordinateur, relancer
`./start.sh` pour le relancer.

Sans Node.js (ou sous Windows et Linux), un serveur qui n'écoute que sur `::1` reste injoignable ; l'analyse
l'indique. Il suffit alors de lancer le serveur avec `--host 127.0.0.1` (par exemple
`ng serve --host 127.0.0.1`), sans modifier le projet.

### Sites autorisés

Tous les sites peuvent être analysés, sans réglage. Pour limiter l'outil à certains sites (tableau de bord ouvert
sur le réseau), voir `RGAA_ALLOWED_HOSTS` dans `.env.example`.

### Podman au lieu de Docker

Installer [Podman](https://podman.io/docs/installation) avec `podman compose` (ou `podman-compose`). Le script
utilise Docker s'il est démarré, sinon Podman. Pour imposer l'un des deux : `RGAA_ENGINE=podman ./start.sh` (ou
`set RGAA_ENGINE=podman` avant `start.bat`). Sous macOS et Windows, le script crée et démarre lui-même la machine
virtuelle Podman si besoin.

### Dans une machine virtuelle

Lancé dans une VM, le tableau de bord s'ouvre depuis la VM sur http://localhost:38080. Pour l'ouvrir depuis
l'ordinateur hôte, mettre `RGAA_BIND_ADDRESS=0.0.0.0` dans `.env`, relancer le script, puis utiliser
l'adresse affichée (`http://<IP de la VM>:38080`). Le tableau de bord devient alors visible sur le réseau
de la VM : seul le jeton le protège.

### Jetons

Le jeton est créé automatiquement au premier lancement et gardé dans `.env`. Pour donner un accès à une autre
personne, générer un jeton avec `openssl rand -hex 32` et l'ajouter dans `RGAA_API_TOKENS`, après une virgule.
Ne jamais partager son `.env`.

### Arrêter, mettre à jour, tout effacer

```bash
docker compose down            # arrêter
docker compose pull            # récupérer la dernière version
docker compose down -v         # arrêter ET effacer l'historique des analyses
```

Avec Podman, remplacer `docker compose` par `podman compose` (ou `podman-compose`) : le script affiche la
commande d'arrêt à utiliser.

Pour passer à une nouvelle version du bundle : remplacer le dossier par le nouveau zip **en gardant son `.env`**
(il contient le jeton), puis relancer le script.

## Usage responsable

N'analyser que des sites que l'on est autorisé à tester. L'outil ne remplace pas un audit RGAA complet.
Fourni tel quel, sans garantie. Projet indépendant, non officiel.

© ChloeGlbrt, tous droits réservés.
