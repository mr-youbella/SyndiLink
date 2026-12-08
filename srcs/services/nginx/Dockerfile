FROM nginx:stable-trixie

RUN apt-get update \
	&& apt-get install -y --no-install-recommends openssl \
	&& rm -rf /var/lib/apt/lists/*

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 generate-certificate.sh /docker-entrypoint.d/40-generate-certificate.sh
