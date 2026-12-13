COMPOSE = docker compose --env-file srcs/.env -p syndilink -f srcs/docker-compose.yml

all:
	$(COMPOSE) up --build -d --wait

down:
	$(COMPOSE) down

fclean:
	$(COMPOSE) down --volumes

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

re: down all

.PHONY: all down fclean logs ps re
