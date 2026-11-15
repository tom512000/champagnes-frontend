# Champagnes Frontend

Application React 19 + TypeScript + Vite pour consulter et gérer la collection de capsules.
L'état est géré avec Redux Toolkit, l'interface avec Tailwind 4 et des composants shadcn/ui.

## Prérequis

- Docker + Docker Compose et Make, ou Node.js 20+ pour travailler sans Docker
- Le backend lancé sur http://localhost:8000 (voir `champagnes-backend`)

## Démarrage rapide

```bash
make install   # construit l'image de dev et démarre Vite
```

Application : http://localhost:5173

En dev, le compte administrateur est `admin@champagnes.fr` / `champagnes123` (créé par `make install`
ou `make reset-db` côté backend). Le bouton « Continuer en tant qu'invité » donne un accès en lecture seule.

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

Les valeurs de dev sont dans `.env`. Pour les surcharger en local, utilisez `.env.local` (non
versionné). En production, ces URL sont intégrées au build (voir plus bas).

## Commandes

`make` affiche toutes les commandes. Par défaut, les commandes npm tournent dans le conteneur de
dev ; ajoutez `LOCAL=1` pour utiliser le Node.js local (par exemple `make test LOCAL=1`).

| Commande | Rôle |
| --- | --- |
| `make up` / `make down` / `make build` | Démarrer / arrêter / reconstruire le serveur de dev |
| `make logs`, `make shell` | Logs, shell dans le conteneur |
| `make npm c="install foo"` | Lancer npm |
| `make test`, `make test-watch`, `make coverage` | Tests Vitest |
| `make lint`, `make typecheck`, `make format` | ESLint, TypeScript, Prettier |
| `make check` | Lint + typecheck + tests |
| `make audit` | Audit des dépendances de production |
| `make build-app` | Build de production dans `dist/` |

## Architecture

```
src/
  App.tsx                 orchestration : onglets, modales, actions
  config.ts               URL de l'API et du backend
  services/               client HTTP (fetch-api) et stockage de la session
  store/                  Redux : référentiels (fabrique commune), capsules, stats, auth
  hooks/                  useCapsuleCollection (filtres/tri/page -> requête), useReferentials
  components/capsule/     carte, détail, filtres, modales, pagination, vitrine
  components/ui/          composants shadcn/ui
  utils/                  fonctions pures : requête, pagination, prix, formulaire, visuels
  test/                   setup Vitest et fixtures
```

- Les erreurs de l'API (messages, violations de validation) sont affichées telles quelles.
  Une erreur 401 sur une requête authentifiée déconnecte l'utilisateur, sans recharger la page.
- La recherche texte attend 300 ms après la dernière frappe, et une requête en cours est annulée
  lorsqu'une nouvelle part : les résultats affichés correspondent toujours au dernier filtre.
- Les prix sont envoyés à l'API sous forme de chaînes décimales (`"12.50"`).
- L'onglet Statistiques (recharts) est chargé à la demande.

## Tests

```bash
make test          # ou npm test
make coverage      # rapport dans coverage/
```

Les tests couvrent le client HTTP, les slices Redux, les fonctions utilitaires, les composants
(filtres, modale d'exemplaire) et des parcours complets de l'application (connexion, mode invité,
recherche sans résultat).

## Production

```bash
make prod-build    # http://localhost:8080
```

Le Dockerfile multi-stage construit `dist/` puis le sert avec nginx (fallback SPA, `index.html`
jamais mis en cache, assets hashés mis en cache un an, en-têtes de sécurité). Les URL de l'API
sont intégrées au build et se surchargent ainsi :

```bash
PROD_API_URL=https://api.example.com/api PROD_BACKEND_URL=https://api.example.com PROD_PORT=80 make prod-build
```

Pensez à autoriser l'origine du frontend côté backend (`CORS_ALLOW_ORIGIN` dans `.env.docker.prod`).
