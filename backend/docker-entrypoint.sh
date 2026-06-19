#!/bin/sh
set -e

echo "==> PixelHQ backend starting (NODE_ENV=${NODE_ENV:-unknown})"

if [ -n "${DATABASE_URL}" ] && [ "${SKIP_MIGRATIONS}" != "true" ]; then
  echo "==> Running Prisma migrations..."
  npx prisma migrate deploy
else
  echo "==> Skipping migrations (DATABASE_URL unset or SKIP_MIGRATIONS=true)"
fi

exec "$@"
