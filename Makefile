COMPOSE_DEV = docker compose
COMPOSE_PROD = docker compose -f docker-compose.prod.yml

DEV_SERVICE = frontend-dev
PROD_SERVICE = frontend

.PHONY: help \
	up build down restart logs shell install \
	dev dev-build dev-down dev-restart dev-logs dev-shell dev-install \
	prod prod-build prod-down prod-restart prod-logs prod-shell \
	down-all

help:
	@echo "Targets disponibles:"
	@echo "  make dev          -> Lance la stack dev (hot reload)"
	@echo "  make dev-build    -> Rebuild et lance la stack dev"
	@echo "  make dev-down     -> Stoppe la stack dev"
	@echo "  make dev-restart  -> Redemarre la stack dev"
	@echo "  make dev-logs     -> Logs de la stack dev"
	@echo "  make dev-shell    -> Shell dans le conteneur dev"
	@echo "  make dev-install  -> npm install dans le conteneur dev"
	@echo "  make up           -> Alias de make dev"
	@echo "  make build        -> Alias de make dev-build"
	@echo "  make down         -> Alias de make dev-down"
	@echo "  make restart      -> Alias de make dev-restart"
	@echo "  make logs         -> Alias de make dev-logs"
	@echo "  make shell        -> Alias de make dev-shell"
	@echo "  make install      -> Alias de make dev-install"
	@echo "  make prod         -> Lance la stack prod"
	@echo "  make prod-build   -> Rebuild et lance la stack prod"
	@echo "  make prod-down    -> Stoppe la stack prod"
	@echo "  make prod-restart -> Redemarre la stack prod"
	@echo "  make prod-logs    -> Logs de la stack prod"
	@echo "  make prod-shell   -> Shell dans le conteneur prod"
	@echo "  make down-all     -> Stoppe dev + prod"

dev:
	$(COMPOSE_DEV) up -d

dev-build:
	$(COMPOSE_DEV) up -d --build

dev-down:
	$(COMPOSE_DEV) down

dev-restart: dev-down dev

dev-logs:
	$(COMPOSE_DEV) logs -f

dev-shell:
	$(COMPOSE_DEV) exec $(DEV_SERVICE) sh

dev-install:
	$(COMPOSE_DEV) up -d
	$(COMPOSE_DEV) exec $(DEV_SERVICE) npm install

up: dev

build: dev-build

down: dev-down

restart: dev-restart

logs: dev-logs

shell: dev-shell

install: dev-install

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
