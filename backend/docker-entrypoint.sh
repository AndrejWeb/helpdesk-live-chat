#!/bin/sh
set -e

echo "🔄 Checking if database needs seeding..."
node dist/seeds/check.js
echo "🚀 Starting server..."
exec node dist/index.js
