#!/usr/bin/env bash
# Rewrites the relative paths of the README — its pictures, its links to the pages of docs/ — to
# the files of one tag: GitHub resolves them, a package page on npm does not.
#
#   scripts/package-readme.sh <file> <owner/repo> <tag>
#
# The release runs it on the README it packs; CI runs it on a copy, so a path it would leave
# behind is caught on the pull request and not on the day of a release.
set -euo pipefail

file=$1 repo=$2 tag=$3

sed -i.bak \
  -e "s#src=\"docs/media/#src=\"https://raw.githubusercontent.com/$repo/$tag/docs/media/#g" \
  -e "s#](docs/#](https://github.com/$repo/blob/$tag/docs/#g" \
  -e "s#](CONTRIBUTING.md)#](https://github.com/$repo/blob/$tag/CONTRIBUTING.md)#g" \
  "$file"
rm -f "$file.bak"

grep -q "raw.githubusercontent.com/$repo/$tag/docs/media/" "$file" \
  || { echo "no picture of $file was pointed at $tag"; exit 1; }

# Whatever is still relative — a picture, a link — leads nowhere from a package page.
left=$(
  { grep -noE 'src="[^"]+"' "$file" | grep -vE 'src="https://' || true
    grep -noE '\]\([^)]+\)' "$file" | grep -vE '\]\((https://|#)' || true; }
)
if [ -n "$left" ]; then
  echo "relative paths left in $file:"
  echo "$left"
  exit 1
fi
