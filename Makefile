# Variables
FRONT=docker exec -it champagnes-frontend-frontend-1
COMPOSE=docker compose

# ------------------------------
# Containers
# ------------------------------

up:
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

build:
	$(COMPOSE) up -d --build

install: 
	$(COMPOSE) up -d
	$(FRONT) npm install

restart: down up

logs:
	$(COMPOSE) logs -f

bash:
	$(FRONT) bash
