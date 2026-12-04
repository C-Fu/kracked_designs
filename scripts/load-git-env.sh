#!/usr/bin/env bash
# Loads git.env into the current shell, then configures this repo's git
# identity and remote. Source it so the env vars persist:
#
#   source ./scripts/load-git-env.sh
#
# Never prints the PAT. Refuses classic/over-scoped tokens.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${1:-$REPO_ROOT/git.env}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE — copy git.env.example to git.env and fill it in." >&2
  return 1 2>/dev/null || exit 1
fi

# shellcheck disable=SC1090
source "$ENV_FILE"

: "${GIT_USER_NAME:?git.env must define GIT_USER_NAME}"
: "${GIT_USER_EMAIL:?git.env must define GIT_USER_EMAIL}"
if [[ "$GIT_USER_EMAIL" == "you@example.com" ]]; then
  echo "git.env still has the placeholder email." >&2
  return 1 2>/dev/null || exit 1
fi

git -C "$REPO_ROOT" config user.name  "$GIT_USER_NAME"
git -C "$REPO_ROOT" config user.email "$GIT_USER_EMAIL"

if [[ -n "${GIT_REMOTE_URL:-}" ]]; then
  if git -C "$REPO_ROOT" remote | grep -qx origin; then
    git -C "$REPO_ROOT" remote set-url origin "$GIT_REMOTE_URL"
  else
    git -C "$REPO_ROOT" remote add origin "$GIT_REMOTE_URL"
  fi
fi

export GSD_PAGES_BASE_URL="${GSD_PAGES_BASE_URL:-}"
unset GIT_ASKPASS || true

case "${GH_PAT:-}" in
  "")
    echo "No GH_PAT set — git push will use your credential manager / SSH as usual."
    ;;
  ghp_*)
    echo "Refusing classic PAT (ghp_). Create a fine-grained token scoped to C-Fu/kracked_designs with Contents: Read+write." >&2
    GH_PAT=
    return 1 2>/dev/null || exit 1
    ;;
  github_pat_*)
    export GH_PAT
    export GIT_ASKPASS="$REPO_ROOT/scripts/git-askpass.sh"
    export GIT_ASKPASS_REQUIRE=force
    chmod +x "$GIT_ASKPASS" 2>/dev/null || true
    echo "PAT configured via GIT_ASKPASS (fine-grained). Plain 'git push' will not prompt."
    ;;
  *)
    echo "Unrecognised GH_PAT format. Use a fine-grained GitHub PAT (github_pat_...) or leave GH_PAT empty." >&2
    GH_PAT=
    return 1 2>/dev/null || exit 1
    ;;
esac

echo "Loaded git.env for '$GIT_USER_NAME <$GIT_USER_EMAIL>' (repo-local)."
echo "Tip: open a NEW terminal after loading, then run /gsd commands so the SDK inherits these values."
