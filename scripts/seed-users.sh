#!/usr/bin/env bash
# Carga 20 usuarios de prueba para revisar la paginacion.
# Uso: ./scripts/seed-users.sh [URL_BASE]
set -euo pipefail

BASE_URL="${1:-http://localhost:8080}"
PASSWORD="12345678"

names=(
  "Ana Torres"
  "Luis Pérez"
  "María Gómez"
  "Carlos Ruiz"
  "Laura Díaz"
  "Juan Ramírez"
  "Sofía Castillo"
  "Diego Herrera"
  "Valentina Rojas"
  "Andrés Mendoza"
  "Camila Vega"
  "Felipe Navarro"
  "Daniela Ortiz"
  "Santiago Castro"
  "Isabella Romero"
  "Mateo Silva"
  "Gabriela Flores"
  "Nicolás Peña"
  "Mariana Suárez"
  "Sebastián Vargas"
)

created=0
skipped=0

for i in "${!names[@]}"; do
  name="${names[$i]}"
  # ana.torres@gmail.com, luis.perez@gmail.com, ...
  gmail="$(echo "$name" | sed -E 's/ /./g' | tr '[:upper:]' '[:lower:]' | sed -E 's/[áàä]/a/g; s/[éèë]/e/g; s/[íìï]/i/g; s/[óòö]/o/g; s/[úùü]/u/g; s/ñ/n/g')@gmail.com"

  body=$(printf '{"name":"%s","gmail":"%s","password":"%s"}' "$name" "$gmail" "$PASSWORD")
  status=$(curl -s -o /tmp/seed-user-response.json -w "%{http_code}" \
    -X POST "$BASE_URL/api/users" \
    -H "Content-Type: application/json" \
    -d "$body")

  if [[ "$status" == "201" ]]; then
    created=$((created + 1))
    echo "  + $name <$gmail>"
  elif [[ "$status" == "409" ]]; then
    skipped=$((skipped + 1))
    echo "  = $name <$gmail> ya existía, se omite"
  else
    echo "  ! Error $status al crear $name <$gmail>" >&2
    cat /tmp/seed-user-response.json >&2
    echo >&2
  fi
done

rm -f /tmp/seed-user-response.json
echo "Listo: $created creados, $skipped omitidos."
echo "Ver en: $BASE_URL"
