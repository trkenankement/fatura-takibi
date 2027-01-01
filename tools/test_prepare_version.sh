#!/usr/bin/env bash
set -euo pipefail
script="$PWD/tools/prepare_version.sh"
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
cd "$temp"
manifest=custom_components/fatura/manifest.json
mkdir -p "$(dirname "$manifest")"
# Supply a fixed year for the script without relying on the runner's clock.
test_year=2026
printf '{\n  "version": "2026.10"\n}\n' > "$manifest"
printf '## Yayımlanmamış\n\n- Yeni özellik\n\n## 2026.10\n\n- Eski özellik\n' > CHANGELOG.md
tags=$(printf '%s\n' v2026.10 v2026.2 v2026.20-beta v2025.30)
check_version() {
  bash -c "$(sed "s|^year=.*|year=$test_year|" "$script")" <<< "$tags"
  test "$(jq -r .version "$manifest")" = "$1"
  test "$(head -1 CHANGELOG.md)" = "## $1"
  grep -Fxq '## 2026.10' CHANGELOG.md
}
check_version 2026.11
check_version 2026.11
test_year=2027
published=$tags
tags+=$'\nv2026.11'
check_version 2026.11
tags=$published
check_version 2027.01
sed -i '1s/.*/## Unreleased/; /Yeni özellik/d' CHANGELOG.md
if bash -c "$(sed "s|^year=.*|year=$test_year|" "$script")" <<< "$tags"; then exit 1; fi
# Both historical and new stable tags affect the next release; beta does not.
printf '## Unreleased\n\n- Pending change\n\n## 2026.10\n' > CHANGELOG.md
tags=$'v2027.2\n2027.09\n2027.11.0b42\n2027.00\n2026.99'
check_version 2027.10
# The first CalVer release upgrades the historic semantic manifest.
printf '{\n  "version": "2.0.1"\n}\n' > "$manifest"
printf '## Unreleased\n\n- First CalVer change\n\n## 2.0.1\n- Historic release\n' > CHANGELOG.md
tags='v2.0.1'
bash -c "$(sed "s|^year=.*|year=$test_year|" "$script")" <<< "$tags"
test "$(jq -r .version "$manifest")" = 2027.01
grep -Fxq '## 2.0.1' CHANGELOG.md

# The repository's first release starts at its prepared version.
printf '{\n  "version": "2027.01"\n}\n' > "$manifest"
printf '## Unreleased\n\n- Initial release\n' > CHANGELOG.md
tags=''
bash -c "$(sed "s|^year=.*|year=$test_year|" "$script")" <<< "$tags"
test "$(jq -r .version "$manifest")" = 2027.02
grep -Fxq '## 2027.02' CHANGELOG.md
