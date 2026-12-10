#!/usr/bin/env bash
# Crea la base de datos indicada en DB_URL si todavia no existe.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "No se encontro $ENV_FILE. Copia .env.example como .env y ajusta los valores." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

DB_HOST="$(sed -E 's#^jdbc:postgresql://([^:/]+).*#\1#' <<<"$DB_URL")"
DB_PORT="$(sed -E 's#^jdbc:postgresql://[^:/]+:([0-9]+)/.*#\1#' <<<"$DB_URL")"
DB_NAME="$(sed -E 's#^.*/([^/?]+)(\?.*)?$#\1#' <<<"$DB_URL")"

export PGPASSWORD="$DB_PASSWORD"

if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d postgres -tAc \
  "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1; then
  echo "La base de datos '$DB_NAME' ya existe."
else
  psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d postgres \
    -c "CREATE DATABASE \"$DB_NAME\";"
  echo "Base de datos '$DB_NAME' creada."
fi
