#!/usr/bin/env bash
# Stop hook: before Claude finishes a turn that changed code, run typecheck, lint and tests.
# Exit 2 = Claude must keep working; stderr explains what failed.
set -uo pipefail

input="$(cat)"

# Fail closed without jq, but keep the loop guard working so Claude can still stop.
if ! command -v jq >/dev/null; then
  grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true' <<<"$input" && exit 0
  echo "quality-gate.sh: jq is required (sudo apt install -y jq); typecheck/lint/test did not run." >&2
  exit 2
fi

project_dir="${CLAUDE_PROJECT_DIR:-.}"
cd "$project_dir" || exit 0

# Loop guard: if we already blocked once and Claude is continuing from that, let it stop.
[[ "$(jq -r '.stop_hook_active // false' <<<"$input")" == "true" ]] && exit 0

# Nothing to check before the app is scaffolded.
[[ -f package.json && -d node_modules ]] || exit 0

# Only run when source/config files changed (staged, unstaged or untracked).
changed="$(git status --porcelain -- src app components lib content tests '*.ts' '*.tsx' '*.js' '*.mjs' package.json 2>/dev/null)"
[[ -z "$changed" ]] && exit 0

has_script() { jq -e --arg s "$1" '.scripts[$s] != null' package.json >/dev/null 2>&1; }

failed=()
for s in typecheck lint test; do
  if has_script "$s"; then
    if ! out="$(npm run -s "$s" 2>&1)"; then
      failed+=("$s")
      echo "---- npm run $s failed ----" >&2
      echo "$out" | tail -n 40 >&2
    fi
  fi
done

if (( ${#failed[@]} > 0 )); then
  echo "Quality gate failed: ${failed[*]}. Fix the root cause (do not weaken or skip tests), then finish." >&2
  exit 2
fi
exit 0
