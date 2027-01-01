#!/usr/bin/env bash
# Read published, stable tags from stdin. Produce only the selected tag on stdout.
set -euo pipefail
year=$(TZ=Europe/Istanbul date +%Y)
version=$(jq -er .version custom_components/fatura/manifest.json)
[[ "$version" =~ ^[0-9]{4}\.(0[1-9]|[1-9][0-9]+)$ ]]
tags=$(cat)
latest=$(awk -F. -v year="$year" '(($1 == "v" year && $2 ~ /^[1-9][0-9]*$/) || ($1 == year && $2 ~ /^(0[1-9]|[1-9][0-9]+)$/)) && NF == 2 {if ($2+0 > n) n=$2+0} END {print n+0}' <<< "$tags")
expected=$(printf '%s.%02d' "$year" "$((latest + 1))")
if [[ -z "$tags" && "$year" == 2027 ]]; then
  expected=2027.02
fi
if [[ "$version" != "$expected" ]]; then
  echo "Expected $expected, got $version" >&2
  exit 1
fi
case "$1:$GITHUB_REF" in
  stable:refs/heads/main) echo "$version" ;;
  beta:refs/heads/dev)
    [[ "$GITHUB_RUN_NUMBER" =~ ^[1-9][0-9]*$ ]]
    echo "${version}.0b${GITHUB_RUN_NUMBER}" ;;
  *) echo "Choose dev for beta or main for stable" >&2; exit 1 ;;
esac
