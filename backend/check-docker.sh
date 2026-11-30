#!/usr/bin/env bash
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$DIR"

echo "=== CAMPUS CONNECT DOCKER COMPOSE SANITY CHECK ==="
docker-compose config > /dev/null
echo "✓ docker-compose.yml configuration syntax is valid!"

echo ""
echo "To start all backend microservices, Redis, MongoDB, and Frontend, run:"
echo "  docker-compose up --build"
echo ""
echo "Or in detached mode:"
echo "  docker-compose up -d --build"
echo ""
echo "Gateway port: http://localhost:8000"
echo "Frontend port: http://localhost:5173"
