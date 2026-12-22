#!/bin/bash
# Changes the shared team password for the /log page.
#
#   bash scripts/set-team-password.sh
#
# Asks for the new password (typing is hidden), saves it in the site's
# Vercel project and in .env.local, then rebuilds the site so it takes
# effect. Everyone who was signed in is signed out and uses the new one.
set -euo pipefail
cd "$(dirname "$0")/.."

SCOPE="faith-baptist-church"
PREVIEW="https://glsl-website-git-assembly-tracker-faith-baptist-church.vercel.app"
LIVE="https://glseedline.com"

printf "New team password (8 or more characters; typing is hidden): "
read -rs PW; echo
printf "Type it once more: "
read -rs PW2; echo
if [ "$PW" != "$PW2" ]; then echo "Those didn't match. Nothing was changed."; exit 1; fi
if [ "${#PW}" -lt 8 ]; then echo "That's shorter than 8 characters. Nothing was changed."; exit 1; fi
case "$PW" in
  *'"'*|*'\'*|*'$'*|*'`'*|*"'"*) echo "Please leave out quotes, backslashes, \$ and \`. Nothing was changed."; exit 1 ;;
esac

for target in production preview development; do
  printf '%s' "$PW" | vercel env add TRACKER_PASSWORD "$target" --force --yes --scope "$SCOPE" >/dev/null 2>&1 \
    || { echo "Couldn't update Vercel ($target). Run 'vercel login' and try again."; exit 1; }
  echo "  Vercel ($target): updated"
done

# Keep the local copy in step (used by 'npm run dev').
touch .env.local
grep -v '^TRACKER_PASSWORD=' .env.local > .env.local.tmp || true
printf 'TRACKER_PASSWORD="%s"\n' "$PW" >> .env.local.tmp
mv .env.local.tmp .env.local
echo "  .env.local: updated"

# A password change only takes effect on the next build, so rebuild now.
echo "Rebuilding so the new password takes effect (about a minute)..."
if vercel redeploy "$PREVIEW" --scope "$SCOPE" >/dev/null 2>&1; then echo "  Preview: rebuilt"; fi
if [ "$(curl -s -o /dev/null -w '%{http_code}' "$LIVE/log")" = "200" ]; then
  vercel redeploy "$LIVE" --scope "$SCOPE" >/dev/null 2>&1 && echo "  Live site: rebuilt" \
    || echo "  Live site: could not rebuild automatically - redeploy it from the Vercel dashboard."
fi
echo "Done. The old password no longer works once the rebuild finishes."
