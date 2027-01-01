#!/usr/bin/env bash
set -euo pipefail
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
sed 's/^year=.*/year=2027/' tools/release_plan.sh > "$temp/plan.sh"
cd "$temp"
mkdir -p custom_components/fatura
echo '{"version":"2027.01"}' > custom_components/fatura/manifest.json
export GITHUB_RUN_NUMBER=42
export GITHUB_REF=refs/heads/dev
test "$(bash plan.sh beta <<< v2026.10)" = 2027.01.0b42
if bash plan.sh stable </dev/null; then exit 1; fi
export GITHUB_REF=refs/heads/main
test "$(bash plan.sh stable <<< 2027.01.0b42)" = 2027.01
if bash plan.sh beta </dev/null; then exit 1; fi
if bash plan.sh stable <<< 2027.01; then exit 1; fi
# A legacy historical tag and a new stable tag advance the same sequence.
echo '{"version":"2027.10"}' > custom_components/fatura/manifest.json
test "$(bash plan.sh stable <<< $'v2027.2\n2027.09\n2027.11.0b42')" = 2027.10
echo '{"version":"2027.02"}' > custom_components/fatura/manifest.json
test "$(bash plan.sh stable </dev/null)" = 2027.02
if bash plan.sh stable <<< 2027.02; then exit 1; fi
echo '{"version":"2027.03"}' > custom_components/fatura/manifest.json
test "$(bash plan.sh stable <<< 2027.02)" = 2027.03
echo '{"version":"2027.1"}' > custom_components/fatura/manifest.json
if bash plan.sh stable </dev/null; then exit 1; fi
