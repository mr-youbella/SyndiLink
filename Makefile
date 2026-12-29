COMPOSE = docker compose --env-file srcs/.env -p syndilink -f srcs/docker-compose.yml

GREEN  = \033[38;2;112;151;135m
ACCENT = \033[38;2;196;126;101m
WHITE  = \033[97m
GRAY   = \033[90m
RED    = \033[91m
BOLD   = \033[1m
RESET  = \033[0m

all: banner
	$(call start_services,)
	@printf "$(GREEN)╭────────────────────────────────────────────╮$(RESET)\n"
	@printf "$(GREEN)│$(WHITE)       ✔ All services are ready             $(GREEN)│$(RESET)\n"
	@printf "$(GREEN)│$(ACCENT)       ➜ https://localhost:8443             $(GREEN)│$(RESET)\n"
	@printf "$(GREEN)╰────────────────────────────────────────────╯$(RESET)\n\n"

service: banner
	@if [ -z "$(s)" ]; then \
		printf "$(RED)✘ Usage: make service s=<service>$(RESET)\n"; \
		exit 1; \
	fi
	$(call start_services,$(s))
	@printf "$(GREEN)$(BOLD)✔ Service $(s) is ready.$(RESET)\n\n"

down:
	@printf "\n$(ACCENT)▶ Stopping SyndiLink...$(RESET)\n\n"
	@$(COMPOSE) down --remove-orphans
	@printf "\n$(GREEN)✔ All services stopped.$(RESET)\n\n"

fclean:
	@printf "\n$(RED)▶ Removing containers and volumes...$(RESET)\n\n"
	@$(COMPOSE) down --volumes --remove-orphans
	@printf "\n$(GREEN)✔ Cleanup completed.$(RESET)\n\n"

re:
	@$(MAKE) --no-print-directory down
	@$(MAKE) --no-print-directory all

logs:
	@printf "\n$(GREEN)$(BOLD)▶ SyndiLink Logs$(RESET)\n\n"
	@$(COMPOSE) logs -f --tail=100 $(s)

ps:
	@rows=$$($(COMPOSE) ps -a --format '{{.Name}}|{{.RunningFor}}|{{.State}}|{{.Health}}|{{.Ports}}') || exit $$?; \
	printf '%s\n' "$$rows" | awk -F'|' \
		-v green="$(GREEN)" \
		-v red="$(RED)" \
		-v accent="$(ACCENT)" \
		-v gray="$(GRAY)" \
		-v reset="$(RESET)" \
		'NF == 5 { \
			total++; \
			if ($$3 == "running") \
				running++; \
			if ($$3 == "running" && $$4 == "healthy") { \
				icon = "✔"; \
				status = "Healthy"; \
				color = green; \
			} else if ($$3 == "running" && $$4 == "") { \
				icon = "✔"; \
				status = "Running"; \
				color = green; \
			} else if ($$3 == "running" && $$4 == "starting") { \
				icon = "◌"; \
				status = "Starting"; \
				color = accent; \
			} else if ($$4 == "unhealthy") { \
				icon = "✘"; \
				status = "Unhealthy"; \
				color = red; \
				unhealthy++; \
			} else { \
				icon = "✘"; \
				status = $$3; \
				color = red; \
			} \
			ports = ($$5 == "") ? "-" : $$5; \
			lines[total] = sprintf("  %s%s%s  %-34s %-20s %s%-12s%s %s", color, icon, reset, $$1, $$2, color, status, reset, ports); \
		} \
		END { \
			color = (total > 0 && running == total && unhealthy == 0) ? green : accent; \
			line = "────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────"; \
			printf "\n%s[+] Running %d/%d%s\n", color, running, total, reset; \
			printf "%s%s%s\n", gray, line, reset; \
			printf "     %-34s %-20s %-12s %s\n", "CONTAINER", "CREATED", "STATUS", "PORTS"; \
			printf "%s%s%s\n", gray, line, reset; \
			for (i = 1; i <= total; i++) \
				print lines[i]; \
			printf "%s%s%s\n\n", gray, line, reset; \
		}'


define start_services
	@log=$$(mktemp) || exit 1; \
	trap 'rm -f "$$log"' 0; \
	start_time=$$(date +%s); \
	printf "$(ACCENT)▶ Building and starting services...$(RESET)\n\n"; \
	$(COMPOSE) up --build -d --wait $(1) > "$$log" 2>&1 & \
	pid=$$!; \
	trap 'kill "$$pid" 2>/dev/null; exit 130' INT TERM; \
	frame=0; \
	while kill -0 $$pid 2>/dev/null; do \
		case $$frame in \
			0) bar="█████░░░░░░░░░░░░░░░" ;; \
			1) bar="░░░░░█████░░░░░░░░░░" ;; \
			2) bar="░░░░░░░░░░█████░░░░░" ;; \
			3) bar="░░░░░░░░░░░░░░░█████" ;; \
			4) bar="░░░░░░░░░░█████░░░░░" ;; \
			5) bar="░░░░░█████░░░░░░░░░░" ;; \
		esac; \
		elapsed=$$(( $$(date +%s) - start_time )); \
		minutes=$$(( elapsed / 60 )); \
		seconds=$$(( elapsed % 60 )); \
		if [ -t 1 ]; then \
			printf "\r$(GREEN)[%s]$(RESET) Starting services... $(ACCENT)%02d:%02d $(RESET)" \
				"$$bar" "$$minutes" "$$seconds"; \
		fi; \
		frame=$$(( (frame + 1) % 6 )); \
		sleep 0.2; \
	done; \
	elapsed=$$(( $$(date +%s) - start_time )); \
	minutes=$$(( elapsed / 60 )); \
	seconds=$$(( elapsed % 60 )); \
	if [ -t 1 ]; then printf "\r\033[2K"; fi; \
	if wait $$pid; then \
		printf "$(GREEN)[████████████████████] Done$(RESET) $(ACCENT)%02d:%02d$(RESET)\n" \
			"$$minutes" "$$seconds"; \
		printf "$(GREEN)✔ Build and startup completed successfully.$(RESET)\n"; \
		$(MAKE) --no-print-directory ps; \
	else \
		status=$$?; \
		printf "\n$(RED)$(BOLD)✘ Startup failed after %02d:%02d$(RESET)\n" \
			"$$minutes" "$$seconds"; \
		printf "$(RED)──────────────────────────────────────────────────────$(RESET)\n"; \
		cat "$$log"; \
		printf "$(RED)──────────────────────────────────────────────────────$(RESET)\n"; \
		$(MAKE) --no-print-directory ps; \
		exit $$status; \
	fi
endef

banner:
	@printf "\n$(GREEN)$(BOLD)"
	@printf " ███████╗██╗   ██╗███╗   ██╗██████╗ ██╗██╗     ██╗███╗   ██╗██╗  ██╗\n"
	@printf " ██╔════╝╚██╗ ██╔╝████╗  ██║██╔══██╗██║██║     ██║████╗  ██║██║ ██╔╝\n"
	@printf " ███████╗ ╚████╔╝ ██╔██╗ ██║██║  ██║██║██║     ██║██╔██╗ ██║█████╔╝ \n"
	@printf " ╚════██║  ╚██╔╝  ██║╚██╗██║██║  ██║██║██║     ██║██║╚██╗██║██╔═██╗ \n"
	@printf " ███████║   ██║   ██║ ╚████║██████╔╝██║███████╗██║██║ ╚████║██║  ██╗\n"
	@printf " ╚══════╝   ╚═╝   ╚═╝  ╚═══╝╚═════╝ ╚═╝╚══════╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝\n"
	@printf "$(RESET)\n"
	@printf "$(ACCENT)          Smart Residential Building Management$(RESET)\n"
	@printf "$(GRAY)          42 School / ft_transcendence$(RESET)\n\n"

.PHONY: all service down fclean re ps logs banner
