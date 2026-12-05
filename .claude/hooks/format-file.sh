#!/usr/bin/env bash
# PostToolUse(Edit|Write): format the edited file with Prettier, then ESLint --fix.
# Never blocks: formatting problems surface in the Stop quality gate instead.
set -uo pipefail

input="$(cat)"
file="$(jq -r '.tool_input.file_path // ""' <<<"$input")"
project_dir="${CLAUDE_PROJECT_DIR:-.}"
[[ -z "$file" || ! -f "$file" ]] && exit 0

bin="$project_dir/node_modules/.bin"
case "$file" in
  *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs)
    [[ -x "$bin/prettier" ]] && "$bin/prettier" --write --log-level silent "$file" >/dev/null 2>&1
    [[ -x "$bin/eslint" ]] && "$bin/eslint" --fix --quiet "$file" >/dev/null 2>&1
    ;;
  *.json|*.md|*.mdx|*.css|*.yml|*.yaml)
    [[ -x "$bin/prettier" ]] && "$bin/prettier" --write --log-level silent "$file" >/dev/null 2>&1
    ;;
esac
exit 0
