#!/usr/bin/env bash
# Input: published release tag names, one per line.
set -euo pipefail
manifest=custom_components/fatura/manifest.json
year=$(TZ=Europe/Istanbul date +%Y)
tags=$(cat)
latest=$(awk -F. -v year="$year" '(($1 == "v" year && $2 ~ /^[1-9][0-9]*$/) || ($1 == year && $2 ~ /^(0[1-9]|[1-9][0-9]+)$/)) && NF == 2 {if ($2+0 > n) n=$2+0} END {print n+0}' <<< "$tags")
version=$(printf '%s.%02d' "$year" "$((latest + 1))")
if [[ -z "$tags" && "$year" == 2027 ]]; then
  version=2027.02
fi
first=$(grep -m1 '^## ' CHANGELOG.md)
current=$(jq -er '.version' "$manifest")
case "$first" in
  '## Yayımlanmamış'|'## Unreleased') ;;
  "## $current")
    # A prepared December release may still be pending in January.
    if [[ "${current%%.*}" -ge "$year" ]] || grep -Fxq -e "$current" -e "v$current" <<< "$tags"; then
      echo "No pending release notes"
      exit 0
    fi
    [[ -n "$tags" ]] || exit 1
    ;;
  *) echo "Unexpected changelog heading: $first" >&2; exit 1 ;;
esac
awk '/^## / {if (found) exit; found=1; next} found && /^- / {bullet=1} END {exit !bullet}' CHANGELOG.md
if [[ "$current" == "$version" ]]; then
  echo "Already prepared $version. Add changes to the existing section." >&2
  exit 1
fi
if grep -Fxq "## $version" CHANGELOG.md; then exit 1; fi
sed -i "0,/^## /s/^## .*/## $version/" CHANGELOG.md
sed -i -E 's/^  "version": "[0-9]+\.[0-9]+(\.[0-9]+)?"/  "version": "'"$version"'"/' "$manifest"
test "$(jq -er '.version' "$manifest")" = "$version"
echo "Prepared $version"
