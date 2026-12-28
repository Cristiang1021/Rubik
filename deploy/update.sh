#!/usr/bin/env bash
# Vuelve a construir y publicar el sitio después de un git pull.
# Uso: sudo bash deploy/update.sh
set -euo pipefail

if [[ ${EUID} -ne 0 ]]; then
  echo "Ejecuta este script con sudo."
  exit 1
fi

SITE_DIR="/var/www/rubik-studio"
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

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

nginx -t
systemctl reload nginx
echo "Sitio actualizado en ${SITE_DIR}"
