#!/usr/bin/env bash
set -euo pipefail

[[ -f .env ]] || cp .env.example .env
docker compose up -d
npm install
npm run db:schema
npm run load:json
npm test
npm run typecheck
npm run dev
