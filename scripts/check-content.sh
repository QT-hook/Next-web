#!/usr/bin/env bash
set -euo pipefail

base=${1:-http://127.0.0.1:3000}
base=${base%/}
case "$base" in
  http://127.0.0.1:*|http://localhost:*) ;;
  *) printf '%s\n' 'Run this check against a local next dev or next start server.' >&2; exit 1 ;;
esac

slug="smoke-post-$$"
dir="content/blog/$slug"
mkdir "$dir"
trap 'rm -r -- "$dir"' EXIT
mkdir "$dir/images"
cp components/icons/avatar.png "$dir/images/test.png"

write_post() {
  printf '# %s\n\n![测试图](./images/test.png)\n\n```tsx title="demo.tsx" {1}\nconst value = 42\n```\n' "$1" > "$dir/index.pending"
  mv "$dir/index.pending" "$dir/index.md"
}

expect() {
  local route=$1 pattern=$2
  response=$(curl -fsS "$base$route")
  [[ $response == *"$pattern"* ]] || { printf 'Missing %s in %s\n' "$pattern" "$route" >&2; exit 1; }
}

status() { curl -sS -o /dev/null -w '%{http_code}' "$base$1"; }

write_post 'Content smoke title A'
expect /blog 'Content smoke title A'
expect /api/blog-search 'Content smoke title A'
expect "/blog/$slug" 'data-variant="highlighted"'
expect "/blog/$slug" "blog-assets/$slug/images/test.png"
headers=$(curl -fsS -D - -o /dev/null "$base/blog-assets/$slug/images/test.png")
grep -qi 'content-type: image/png' <<< "$headers"
grep -qi 'x-content-type-options: nosniff' <<< "$headers"
[[ $(status "/blog-assets/$slug/index.md") == 404 ]]
ln -s "$PWD/components/icons/avatar.png" "$dir/images/outside.png"
[[ $(status "/blog-assets/$slug/images/outside.png") == 404 ]]

write_post 'Content smoke title B'
expect /blog 'Content smoke title B'
expect /api/blog-search 'Content smoke title B'
expect "/blog/$slug" 'Content smoke title B'

rm "$dir/index.md"
[[ $(status "/blog/$slug") == 404 ]]
[[ $(status "/blog-assets/$slug/images/test.png") == 404 ]]
[[ $(curl -fsS "$base/api/blog-search") != *"$slug"* ]]
[[ $(curl -fsS "$base/blog") != *"$slug"* ]]
echo 'Content smoke check passed.'
