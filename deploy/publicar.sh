#!/usr/bin/env bash
# Publica la API y el SPA en la VM. Se ejecuta desde Git Bash, en cualquier directorio del repo.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
H=javito@javito-e5111c.chilecentral.cloudapp.azure.com
O=(-i "$HOME/.ssh/javito_azure" -o BatchMode=yes)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

dotnet publish backend/Javito.Api -c Release -o "$TMP/api" -v quiet
rm -rf "$TMP/api/wwwroot/uploads"
pnpm build:azure
cp -r frontend/web/build "$TMP/web"
tar -C "$TMP" -czf - api web | ssh "${O[@]}" "$H" 'set -e
	rm -rf ~/nuevo && mkdir ~/nuevo && tar -xzf - -C ~/nuevo
	sudo systemctl stop javito
	sudo rm -rf /srv/javito/api /srv/javito/web
	sudo mv ~/nuevo/api ~/nuevo/web /srv/javito/
	sudo chown -R root:root /srv/javito && sudo chmod -R u=rwX,go=rX /srv/javito
	sudo systemctl start javito'
