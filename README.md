# RGAA Helper – bundle portable

Teste l'analyse d'accessibilité RGAA depuis un tableau de bord web. Tout tourne dans un conteneur (Docker ou Podman), sur ton ordinateur.

## Démarrer

1. Installer et lancer [Docker Desktop](https://www.docker.com/products/docker-desktop/), ou installer
   [Podman](https://podman.io/docs/installation) avec `podman compose`.
2. Télécharger ce dépôt (bouton vert **Code** > **Download ZIP**), puis le dézipper.
3. Double-cliquer sur **`start.bat`** (Windows) ou lancer `./start.sh` (macOS, Linux) depuis un terminal ouvert dans le dossier dézippé.
4. Ouvrir **http://localhost:38080** et coller le **jeton** affiché dans la fenêtre du terminal.

Le premier démarrage télécharge l'image (environ 1,5 Go) : compter quelques minutes.

Le script utilise Docker s'il est démarré, sinon Podman. Pour imposer l'un des deux :
`RGAA_ENGINE=podman ./start.sh` (ou `set RGAA_ENGINE=podman` avant `start.bat`). Sous macOS et Windows,
le script crée et démarre lui-même la machine virtuelle Podman si besoin.

## Analyser un site

Tous les sites peuvent être analysés, sans réglage. Pour limiter l'outil à certains sites (tableau de bord ouvert
sur le réseau), voir `RGAA_ALLOWED_HOSTS` dans `.env.example`.

## Jetons

Le jeton est créé automatiquement au premier lancement et gardé dans `.env`.

## Arrêter, mettre à jour, tout effacer

```bash
docker compose down            # arrêter
docker compose pull            # récupérer la dernière version
docker compose down -v         # arrêter ET effacer l'historique des analyses
```

Avec Podman, remplacer `docker compose` par `podman compose` (ou `podman-compose`) : le script affiche la
commande d'arrêt à utiliser.

## Usage responsable

L'outil ne remplace pas un audit RGAA complet.
Projet indépendant, non officiel.

© ChloeGlbrt, tous droits réservés.
