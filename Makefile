# Champagnes frontend - developer commands
# Run `make` or `make help` to list the targets.
#
# npm commands run inside the dev container by default. Use LOCAL=1 to run them with the local
# Node.js instead, e.g. `make test LOCAL=1`.

COMPOSE_DEV  = docker compose
COMPOSE_PROD = docker compose -f docker-compose.prod.yml
DEV_SERVICE  = frontend-dev
PROD_SERVICE = frontend

ifeq ($(LOCAL),1)
NPM = npm
else
NPM = $(COMPOSE_DEV) run --rm --no-deps $(DEV_SERVICE) npm
endif

.DEFAULT_GOAL := help

.PHONY: help install up down build restart logs shell \
	npm test test-watch coverage lint typecheck format check audit build-app \
	prod prod-build prod-down prod-restart prod-logs prod-shell down-all \
	dev dev-build dev-down dev-restart dev-logs dev-shell dev-install

help:
	@echo "Champagnes frontend - make targets (add LOCAL=1 to run npm locally)"
	@echo ""
	@echo "Development (Vite + hot reload: http://localhost:5173)"
	@echo "  install          Build the dev image and install dependencies"
	@echo "  up / down        Start / stop the dev server"
	@echo "  build            Rebuild the dev image and start (after a package.json change)"
	@echo "  restart          Restart the dev server"
	@echo "  logs             Follow the dev server logs"
	@echo "  shell            Shell in the dev container"
	@echo "  npm c=...        Run npm, e.g. make npm c=\"install foo\""
	@echo ""
	@echo "Quality"
	@echo "  test             Run the test suite (Vitest)"
	@echo "  test-watch       Run the tests in watch mode"
	@echo "  coverage         Run the tests with a coverage report (coverage/)"
	@echo "  lint             ESLint"
	@echo "  typecheck        TypeScript type checking"
	@echo "  format           Prettier on src/"
	@echo "  check            lint + typecheck + test"
	@echo "  audit            npm audit (production dependencies)"
	@echo "  build-app        Production build into dist/"
	@echo ""
	@echo "Production (nginx: http://localhost:8080, PROD_API_URL / PROD_BACKEND_URL / PROD_PORT to override)"
	@echo "  prod-build       Build and start the production image"
	@echo "  prod / prod-down / prod-restart / prod-logs / prod-shell"
	@echo "  down-all         Stop dev and prod"

# ------------------------------------------------------------- development

install: build

up:
	$(COMPOSE_DEV) up -d

down:
	$(COMPOSE_DEV) down

build:
	$(COMPOSE_DEV) up -d --build

restart: down up

logs:
	$(COMPOSE_DEV) logs -f

shell:
	$(COMPOSE_DEV) exec $(DEV_SERVICE) sh

npm:
	$(NPM) $(c)

# ----------------------------------------------------------------- quality

test:
	$(NPM) run test

test-watch:
	$(NPM) run test:watch

coverage:
	$(NPM) run test:coverage

lint:
	$(NPM) run lint

typecheck:
	$(NPM) run typecheck

format:
	$(NPM) run format

check:
	$(NPM) run check

audit:
	$(NPM) audit --omit=dev --registry=https://registry.npmjs.org/

build-app:
	$(NPM) run build

# -------------------------------------------------------------- production

prod:
	$(COMPOSE_PROD) up -d

prod-build:
	$(COMPOSE_PROD) up -d --build

prod-down:
	$(COMPOSE_PROD) down

prod-restart: prod-down prod

prod-logs:
	$(COMPOSE_PROD) logs -f

prod-shell:
	$(COMPOSE_PROD) exec $(PROD_SERVICE) sh

down-all:
	$(COMPOSE_DEV) down
	$(COMPOSE_PROD) down

# ------------------------------------------- aliases kept for compatibility

dev: up
dev-build: build
dev-down: down
dev-restart: restart
dev-logs: logs
dev-shell: shell
dev-install:
	$(COMPOSE_DEV) up -d
	$(COMPOSE_DEV) exec $(DEV_SERVICE) npm install
