# Champagnes Frontend

Application frontend React + TypeScript + Vite.

## Prerequis

- Node.js 20+
- Docker + Docker Compose

## Lancement local sans Docker

```bash
npm install
npm run dev
```

## Docker via Makefile (dev et prod)

Le projet est configure avec:

- `docker-compose.yml` pour le developpement (Vite + hot reload)
- `docker-compose.prod.yml` pour la production (build Vite + Nginx)

### Commandes principales

```bash
make help
```

### Developpement (hot reload, port 5173)

```bash
make dev-build
```

Acces: `http://localhost:5173`

Logs dev:

```bash
make dev-logs
```

Shell dev:

```bash
make dev-shell
```

### Production

```bash
make prod-build
```

Acces: `http://localhost:8080`

Logs prod:

```bash
make prod-logs
```

Shell prod:

```bash
make prod-shell
```

Arret prod:

```bash
make prod-down
```

Arreter dev + prod:

```bash
make down-all
```

## Details techniques Docker

- `Dockerfile` multi-stage:
    - `dev`: lance Vite
    - `build`: genere `dist`
    - `prod`: sert `dist` avec Nginx
- `nginx.conf`: fallback SPA (`try_files ... /index.html`)
- `.dockerignore`: reduit le contexte de build
