#!/bin/sh
set -eu

umask 077
mkdir -p /etc/nginx/ssl

openssl req -x509 -nodes -newkey rsa:2048 -sha256 -days 365 \
	-keyout /etc/nginx/ssl/localhost.key \
	-out /etc/nginx/ssl/localhost.crt \
	-subj "/CN=localhost" \
	-addext "subjectAltName=DNS:localhost,IP:127.0.0.1,IP:::1"
