#!/usr/bin/env bash
set -e
echo "Starting backend…"
(cd backend && npm install && npm start) &
sleep 2
echo "Starting frontend…"
(cd frontend && npm install && npm run dev)
