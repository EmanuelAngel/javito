#!/usr/bin/env bash
# Prepara la VM y la base. Se ejecuta como root en la VM, con este directorio completo copiado, y lee
# de la entrada estándar la contraseña del administrador de MySQL. Se puede repetir.
set -euo pipefail
cd "$(dirname "$0")"
read -r CLAVE_ADMIN
HOST_DB=mysql-javito-e5111c.mysql.database.azure.com
export DEBIAN_FRONTEND=noninteractive

if [ ! -f /swapfile ]; then
	fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
	echo '/swapfile none swap sw 0 0' >>/etc/fstab
fi

apt-get update -qq
apt-get install -yqq curl gpg debian-keyring debian-archive-keyring apt-transport-https >/dev/null
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt >/etc/apt/sources.list.d/caddy-stable.list
apt-get update -qq
apt-get install -yqq caddy aspnetcore-runtime-10.0 mysql-client >/dev/null

id javito-app >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin javito-app
mkdir -p /srv/javito/api /srv/javito/web /var/lib/javito/uploads /etc/javito
chown javito-app: /var/lib/javito/uploads

umask 077
CNF=$(mktemp)
trap 'rm -f "$CNF"' EXIT
printf '[client]\nhost=%s\nuser=javitoadmin\npassword="%s"\nssl-mode=REQUIRED\n' "$HOST_DB" "$CLAVE_ADMIN" >"$CNF"
db() { mysql --defaults-extra-file="$CNF" --default-character-set=utf8mb4 "$@"; }

[ -n "$(db -N -e "SHOW DATABASES LIKE 'javito'")" ] || db <produccion.sql

if [ ! -f /etc/javito/javito.env ]; then
	CLAVE_APP="Jv1-$(openssl rand -hex 24)"
	db -e "CREATE USER IF NOT EXISTS 'javito_app'@'%' IDENTIFIED BY '$CLAVE_APP';
		ALTER USER 'javito_app'@'%' IDENTIFIED BY '$CLAVE_APP';
		GRANT SELECT, INSERT, UPDATE, DELETE ON javito.* TO 'javito_app'@'%';"
	{
		echo "ConnectionStrings__Javito=\"Server=$HOST_DB;Port=3306;Database=javito;User ID=javito_app;Password=$CLAVE_APP;SslMode=VerifyFull;Maximum Pool Size=10\""
		echo "Jwt__Clave=$(openssl rand -hex 48)"
	} >/etc/javito/javito.env
fi

install -m 644 javito.service /etc/systemd/system/javito.service
install -m 644 Caddyfile /etc/caddy/Caddyfile
systemctl daemon-reload
systemctl enable javito caddy >/dev/null 2>&1
systemctl restart caddy

echo "tablas: $(db -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='javito'")"
echo "categorias: $(db -N -e 'SELECT COUNT(*) FROM javito.categoria')"
echo "dotnet: $(dotnet --list-runtimes | grep -c AspNetCore)  caddy: $(systemctl is-active caddy)"
