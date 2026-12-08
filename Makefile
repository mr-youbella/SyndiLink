COMPOSE = docker compose -p syndilink -f srcs/docker-compose.yml

all:
	$(COMPOSE) up --build -d --wait

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

re: down all

.PHONY: all down logs ps re
