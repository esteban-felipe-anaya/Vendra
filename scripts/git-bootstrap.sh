#!/usr/bin/env bash
# Vendra — initialize each component as its own git repo with a clean initial commit,
# then prepare the main repo. Does NOT push (you create the remotes and push).
#
# This script REFUSES to run until you set your own git identity, so no invented or
# tool/AI name can ever land in history:
#
#   git config --global user.name  "Your Name"
#   git config --global user.email "you@example.com"
#
# Usage:  bash scripts/git-bootstrap.sh
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$(pwd)"

NAME="$(git config user.name || true)"
if [[ -z "${NAME}" ]]; then
  echo "✗ git user.name is not set. Set it first (do not use a tool/AI name):"
  echo '    git config --global user.name  "Your Name"'
  echo '    git config --global user.email "you@example.com"'
  exit 1
fi
echo "→ Committing as: ${NAME} <$(git config user.email)>"

commit_component () {
  local dir="$1" msg="$2"
  echo "── ${dir}"
  ( cd "${ROOT}/${dir}"
    [[ -d .git ]] || git init -q
    git checkout -q -B main
    git add -A
    if git diff --cached --quiet; then
      echo "   (nothing to commit)"
    else
      git commit -q -m "${msg}"
      echo "   committed."
    fi )
}

commit_component backend "feat: Spring Boot API + Supabase schema, RLS, seed, OpenAPI contract"
commit_component web     "feat: Next.js storefront + merchant portal on the typed API"
commit_component admin   "feat: Next.js platform admin console (MUI X)"
commit_component mobile  "feat: Flutter customer + courier app (Material 3)"

echo "── main repo"
git add -A
if git diff --cached --quiet; then
  echo "   (nothing to commit)"
else
  git commit -q -m "feat: Vendra monorepo — docs, design tokens, submodule wiring"
  echo "   committed."
fi

cat <<'EOF'

✓ Local commits created. Next (you do this — the agent never pushes):
  1) Create the four remotes (already referenced in .gitmodules).
  2) Push each component, then wire submodules — see docs/runbooks/submodules.md.
EOF
