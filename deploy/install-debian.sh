#!/usr/bin/env bash
# Instala o actualiza Rubik en Debian: construye dist/, lo publica y deja Nginx listo.
# Uso:
#   sudo bash deploy/install-debian.sh
#   sudo bash deploy/install-debian.sh tu-dominio.com
set -euo pipefail

if [[ ${EUID} -ne 0 ]]; then
  echo "Ejecuta este script con sudo."
  exit 1
fi

DOMAIN="${1:-}"
SITE_DIR="/var/www/rubik-studio"
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NGINX_SITE="/etc/nginx/sites-available/rubik-studio"

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y nginx rsync

if ! command -v node >/dev/null 2>&1 || ! node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)"; then
  echo "Hace falta Node.js 20 o superior para construir el sitio."
  echo "En Debian: curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs"
  exit 1
fi

cd "${REPO_DIR}"
if [[ -f package-lock.json ]]; then
  npm ci
else
  npm install
fi
npm run build

mkdir -p "${SITE_DIR}"
rsync -a --delete "${REPO_DIR}/dist/" "${SITE_DIR}/"
chown -R www-data:www-data "${SITE_DIR}"

if [[ -n "${DOMAIN}" ]]; then
  sed "s/tudominio.com/${DOMAIN}/g" "${REPO_DIR}/deploy/nginx.conf" > "${NGINX_SITE}"
else
  # Sin dominio: responde por IP o por el nombre que ya apunte al servidor.
  sed "s/server_name tudominio.com www.tudominio.com;/server_name _;/" "${REPO_DIR}/deploy/nginx.conf" > "${NGINX_SITE}"
fi

ln -sfn "${NGINX_SITE}" /etc/nginx/sites-enabled/rubik-studio
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl enable nginx
systemctl reload nginx

echo
echo "Sitio publicado en ${SITE_DIR}"
if [[ -n "${DOMAIN}" ]]; then
  echo "Cuando el DNS de ${DOMAIN} apunte a este servidor, activa HTTPS con:"
  echo "  sudo apt-get install -y certbot python3-certbot-nginx"
  echo "  sudo certbot --nginx -d ${DOMAIN} -d www.${DOMAIN}"
else
  echo "Cuando tengas dominio, vuelve a ejecutar:"
  echo "  sudo bash deploy/install-debian.sh tu-dominio.com"
fi
