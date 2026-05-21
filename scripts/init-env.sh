#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET_ENV="${1:-dev}"
TARGET_FILE="${PROJECT_ROOT}/.env.${TARGET_ENV}"
EXAMPLE_FILE="${PROJECT_ROOT}/.env.example"

if [ -f "$TARGET_FILE" ]; then
    echo "ERROR: ${TARGET_FILE} already exists. Remove it first or choose a different environment."
    exit 1
fi

if [ ! -f "$EXAMPLE_FILE" ]; then
    echo "ERROR: .env.example not found at ${EXAMPLE_FILE}"
    exit 1
fi

cp "$EXAMPLE_FILE" "$TARGET_FILE"

# Replace CHANGE_ME placeholders with REPLACE_ME
if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' 's/CHANGE_ME[^ ]*/REPLACE_ME/g' "$TARGET_FILE"
else
    sed -i 's/CHANGE_ME[^ ]*/REPLACE_ME/g' "$TARGET_FILE"
fi

echo "Created ${TARGET_FILE} from .env.example"
echo "Please edit it and replace all REPLACE_ME values with real credentials."
echo ""
echo "To generate a SECRET_KEY:"
echo "  python -c \"import secrets; print(secrets.token_urlsafe(32))\""
