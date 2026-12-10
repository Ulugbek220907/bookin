#!/usr/bin/env bash
# Builds the Hub's pages (web/out) so the Rust server can embed them.
# Vercel's Rust builder runs this file before `cargo build --release`;
# run it yourself before a local release build.
set -euo pipefail
cd "$(dirname "$0")/web"
npm ci --no-audit --no-fund
npm run build
