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
PROJECT="prj_kiSEt5l5mR22JPZs1fuMlaFIJIFi"   # glsl-website
TEAM="team_KVk7H2XI68L4AYwRboquicit"         # faith-baptist-church
PREVIEW="https://glsl-website-git-assembly-tracker-faith-baptist-church.vercel.app"
LIVE="https://glseedline.com"

# Find the vercel command. It is often installed under nvm, which only an
# interactive shell loads, so look there too.
if ! command -v vercel >/dev/null 2>&1; then
  for dir in "$HOME"/.nvm/versions/node/*/bin /opt/homebrew/bin /usr/local/bin; do
    if [ -x "$dir/vercel" ]; then PATH="$dir:$PATH"; break; fi
  done
fi
if ! command -v vercel >/dev/null 2>&1; then
  echo "Can't find the 'vercel' command. Install it with: npm i -g vercel"; exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  echo "Can't find the 'node' command, which this script needs."; exit 1
fi

# Reads back when each of the three Vercel settings last changed (never the
# password itself), so the script can prove a change really landed.
stamps() {
  vercel api "/v9/projects/$PROJECT/env?teamId=$TEAM" --raw 2>/dev/null | node -e '
    let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
      const out = {};
      for (const e of JSON.parse(s).envs || [])
        if (e.key === "TRACKER_PASSWORD") for (const t of e.target || []) out[t] = e.id + ":" + e.updatedAt;
      console.log(["production", "preview", "development"].map((t) => out[t] || "none").join(" "));
    });' 2>/dev/null || echo "? ? ?"
}

# Make sure we can reach the project before asking for anything.
if ! CHECK="$(vercel env ls --scope "$SCOPE" 2>&1)"; then
  echo "Couldn't reach the Vercel project. Vercel said:"; echo "$CHECK" | tail -5
  echo "If it mentions logging in, run 'vercel login' and try again."; exit 1
fi
if [ "$(stamps)" = "? ? ?" ]; then
  echo "Reached Vercel, but couldn't read the project's settings. Nothing was changed."; exit 1
fi
if [ "${1:-}" = "--check" ]; then
  echo "All good: found vercel and reached the project. Nothing was changed."; exit 0
fi

printf "New team password (8 or more characters; typing is hidden): "
read -rs PW; echo
printf "Type it once more: "
read -rs PW2; echo
if [ "$PW" != "$PW2" ]; then echo "Those didn't match. Nothing was changed."; exit 1; fi
if [ "${#PW}" -lt 8 ]; then echo "That's shorter than 8 characters. Nothing was changed."; exit 1; fi
case "$PW" in
  *'"'*|*'\'*|*'$'*|*'`'*|*"'"*) echo "Please leave out quotes, backslashes, \$ and \`. Nothing was changed."; exit 1 ;;
esac

# Save it in Vercel, once for each place the site runs. This talks to
# Vercel's API directly: "vercel env add" stops to ask a question for the
# preview setting and, when it can't, quits quietly without saving anything.
read -r B_PROD B_PREV B_DEV <<< "$(stamps)"
for target in production preview development; do
  kind="sensitive"; [ "$target" = "development" ] && kind="encrypted"
  if ! OUT="$(printf '{"key":"TRACKER_PASSWORD","value":"%s","type":"%s","target":["%s"]}' "$PW" "$kind" "$target" \
      | vercel api "/v10/projects/$PROJECT/env?upsert=true&teamId=$TEAM" -X POST --input - --silent 2>&1)"; then
    echo "Couldn't update Vercel ($target). Vercel said:"; echo "$OUT" | tail -5
    echo "If an earlier line above says 'updated', run this again to finish the job."; exit 1
  fi
done
# Don't take Vercel's word for it: read the settings back and make sure
# each one really changed.
read -r A_PROD A_PREV A_DEV <<< "$(stamps)"
FAILED=""
[ "$A_PROD" != "none" ] && [ "$A_PROD" != "?" ] && [ "$A_PROD" != "$B_PROD" ] && echo "  Vercel (production): updated" || FAILED="$FAILED production"
[ "$A_PREV" != "none" ] && [ "$A_PREV" != "?" ] && [ "$A_PREV" != "$B_PREV" ] && echo "  Vercel (preview): updated" || FAILED="$FAILED preview"
[ "$A_DEV" != "none" ] && [ "$A_DEV" != "?" ] && [ "$A_DEV" != "$B_DEV" ] && echo "  Vercel (development): updated" || FAILED="$FAILED development"
if [ -n "$FAILED" ]; then
  echo "These did NOT change in Vercel:$FAILED"
  echo "The password is only partly changed. Run this again; if it repeats, set"
  echo "TRACKER_PASSWORD by hand in the Vercel dashboard (Settings > Environment Variables)."
  exit 1
fi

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
