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

1. Cliquer sur **Nouvelle analyse**.
2. Remplir le formulaire :

   | Champ | Exemple |
   | --- | --- |
   | **Adresse du site** | `https://mon-site.fr` ou `http://localhost:4200` |
   | **Pages à analyser** | `/`, `/contact`… (**Ajouter une page à analyser** pour en mettre plusieurs) |
   | **Connexion** | si le site demande de se connecter : cocher la case, puis indiquer la page de connexion, l'identifiant et le mot de passe d'un compte de test |

3. Cliquer sur **Lancer l'analyse**. On peut fermer l'onglet : l'analyse continue, et se retrouve dans **Analyses**.
4. Lire les résultats :
   - **Synthèse** : nombre d'erreurs, points à vérifier, critères à contrôler à la main ;
   - **Résultats** : chaque problème, avec sa page, l'élément en cause et une capture d'écran ;
   - **Rapports** : à télécharger en HTML, CSV (Excel) ou JSON.

Tous les sites peuvent être analysés, sans réglage. Pour limiter l'outil à certains sites (tableau de bord ouvert
sur le réseau), voir `RGAA_ALLOWED_HOSTS` dans `.env.example`.

### Captures d'écran

#### Accueil

<img width="1038" height="951" alt="image" src="https://github.com/user-attachments/assets/25b81486-9cc6-4125-b655-962aaa17afe4" />

#### Mes analyses

<img width="1038" height="435" alt="image" src="https://github.com/user-attachments/assets/fab65000-d3c4-4b72-98d7-e7a4d73896b3" />

#### Synthèse

<img width="1038" height="828" alt="image" src="https://github.com/user-attachments/assets/7b37f10f-d03a-4965-908d-8ffdc7e61d09" />

#### Résultats

<img width="1022" height="913" alt="image" src="https://github.com/user-attachments/assets/c300f54d-07ec-4f5f-92ef-9a57a587aef1" />

#### Rapports

<img width="987" height="436" alt="image" src="https://github.com/user-attachments/assets/0f6d247c-6b00-4201-91ad-361981c50023" />

### Site lancé sur cet ordinateur (`localhost`)

Un site en développement (`http://localhost:4200`, `http://localhost:3000`…) s'analyse tel quel, sans rien
modifier dans le projet : RGAA Helper relaie `localhost` vers l'ordinateur.

Sous macOS, les serveurs qui n'écoutent qu'en IPv6 (`::1`, fréquent avec Angular ou Vite) sont pris en charge
par un petit relais que `start.sh` lance si Node.js est installé. Après un redémarrage de l'ordinateur, relancer
`./start.sh`. Sans Node.js, ou sous Windows et Linux, lancer le serveur avec `--host 127.0.0.1` (par exemple
`ng serve --host 127.0.0.1`).

## En cas de problème

| Message | Solution |
| --- | --- |
| « Docker n'est pas démarré » | Lancer Docker Desktop, attendre qu'il soit prêt, puis relancer le script. |
| « Jeton refusé » | Recopier le jeton affiché dans le terminal, sans espace autour. |
| « l'ordinateur ne répond pas sur le port… » | Vérifier que le site est lancé ; sous macOS, relancer `./start.sh`. |
| « Connexion impossible (scénario « login »…) » | Vérifier la page de connexion, l'identifiant et le mot de passe, sinon ouvrir **Réglages avancés de la connexion**. |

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

L'outil n'est qu'une aide au développement, ne remplace pas un audit RGAA complet.
Projet indépendant, non officiel.

© ChloeGlbrt, tous droits réservés.
