# Champagnes ! – interface

Interface de **Champagnes !**, une application de gestion de collection de capsules de champagne.
Elle consomme l'API [champagnes-backend](https://github.com/tom512000/champagnes-backend).

## Fonctionnalités

- **Ma collection** : grille de capsules avec recherche, filtres (producteur, couleur, matière,
  taille, état, décoration, inscription, lieu, note minimale, favoris, muselet), tri et pagination.
- **Fiche capsule** : photo, caractéristiques et exemplaires possédés, chacun avec son état, son
  prix estimé et un commentaire.
- **Édition** : création, modification et suppression des capsules et de leurs exemplaires, upload
  de photo, mise en favori.
- **Statistiques** : valeur estimée de la collection, note moyenne, répartitions et classements en
  graphiques.
- **Vitrine** : les capsules favorites mises en avant.
- **Mode invité** : consultation en lecture seule, sans compte ; l'édition est réservée aux
  administrateurs.

## Stack

React 19 · TypeScript · Vite · Redux Toolkit · Tailwind CSS 4 · shadcn/ui (Radix UI) · Recharts ·
Vitest et Testing Library · Docker · Nginx

## Démarrage

Prérequis : Docker, Docker Compose et `make`, ou Node.js 20+ sans Docker. L'API doit tourner sur
http://localhost:8000 (voir [champagnes-backend](https://github.com/tom512000/champagnes-backend)).

```bash
make install   # construit l'image de développement et démarre Vite
```

L'application est servie sur http://localhost:5173. En développement, le compte administrateur est
`admin@champagnes.fr` / `champagnes123` (créé côté API par `make install` ou `make reset-db`) ;
le bouton « Continuer en tant qu'invité » donne un accès en lecture seule.

Sans Docker :

```bash
npm install
npm run dev
```

## Configuration

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `VITE_API_URL` | URL de l'API | `http://localhost:8000/api` |
| `VITE_BACKEND_URL` | Origine qui sert les images uploadées (`/upload/...`) | `VITE_API_URL` sans `/api` |

Les valeurs de développement sont dans `.env` ; `.env.local` (non versionné) les surcharge.
En production, ces URL sont intégrées au build.

## Commandes

`make` liste toutes les commandes. Elles tournent dans le conteneur de développement ; `LOCAL=1`
utilise le Node.js de la machine (`make test LOCAL=1`).

| Commande | Rôle |
| --- | --- |
| `make up` / `make down` / `make build` | Démarrer, arrêter, reconstruire le serveur de développement |
| `make logs`, `make shell` | Logs, shell dans le conteneur |
| `make npm c="install foo"` | npm dans le conteneur |
| `make test`, `make test-watch`, `make coverage` | Tests Vitest |
| `make lint`, `make typecheck`, `make format` | ESLint, TypeScript, Prettier |
| `make check` | Lint, typecheck et tests |
| `make audit` | Audit des dépendances de production |
| `make build-app` | Build de production dans `dist/` |

## Architecture

```
src/
  App.tsx                 orchestration : onglets, modales, actions
  config.ts               URL de l'API et du backend
  services/               client HTTP et stockage de la session
  store/                  Redux : référentiels (fabrique commune), capsules, statistiques, auth
  hooks/                  useCapsuleCollection (filtres, tri, page -> requête), useReferentials
  components/capsule/     carte, fiche, filtres, modales, pagination, vitrine
  components/stats/       tableau de bord des statistiques
  components/ui/          composants shadcn/ui
  utils/                  fonctions pures : requête, pagination, prix, formulaire, visuels
  test/                   configuration Vitest et fixtures
```

- Les erreurs de l'API (messages, violations de validation) sont affichées telles quelles ; un 401
  sur une requête authentifiée déconnecte l'utilisateur sans recharger la page.
- La recherche attend 300 ms après la dernière frappe et annule la requête précédente : les
  résultats affichés correspondent toujours au dernier filtre.
- L'onglet Statistiques et Recharts sont chargés à la demande.

## Tests

```bash
make test       # ou npm test
make coverage   # rapport dans coverage/
```

Les tests couvrent le client HTTP, les slices Redux, les utilitaires, les composants (filtres,
modale d'exemplaire) et des parcours complets : connexion, mode invité, recherche sans résultat.

## Production

```bash
make prod-build    # http://localhost:8080
```

Le Dockerfile multi-étapes construit `dist/` puis le sert avec Nginx : repli SPA, `index.html`
jamais mis en cache, assets hashés mis en cache un an, en-têtes de sécurité. Les URL de l'API se
surchargent au build :

```bash
PROD_API_URL=https://api.example.com/api PROD_BACKEND_URL=https://api.example.com PROD_PORT=80 make prod-build
```

L'origine du front doit être autorisée côté API (`CORS_ALLOW_ORIGIN` dans `.env.docker.prod`).
