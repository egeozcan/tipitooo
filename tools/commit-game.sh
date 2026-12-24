#!/bin/sh
# Commits and pushes one game folder. Several builders share this checkout, so it takes a lock
# and never touches anything outside games/<id>.
# Usage: tools/commit-game.sh <id> "<message>"
set -e
cd "$(dirname "$0")/.."
id=$1
# The two lines below are added here, so drop them if the message already has them.
msg=$(printf '%s\n' "$2" | sed -e '/^Co-Authored-By:/d' -e '/^Claude-Session:/d')
[ -d "games/$id" ] && [ -n "$msg" ] || { echo 'Usage: tools/commit-game.sh <id> "<message>"' >&2; exit 2; }
exec 9>.git/commit-game.lock
flock 9
git add -- "games/$id"
if git diff --cached --quiet -- "games/$id"; then echo "nothing to commit for $id"; exit 0; fi
git commit -q -m "$msg

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013m9ft6JCzxiNsoJ9nHUwPZ" -- "games/$id"
for wait in 0 2 4 8; do
  sleep $wait
  git push -q -u origin HEAD && { echo "pushed $(git log -1 --format='%h %s')"; exit 0; }
done
echo "committed, but the push failed; it will go out with the next one"
