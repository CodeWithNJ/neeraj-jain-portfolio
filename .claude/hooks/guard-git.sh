#!/usr/bin/env bash
# PreToolUse(Bash) guard: enforces Gitflow + safety rules from AGENTS.md.
# Exit 2 = block the tool call; stderr is shown to Claude as the reason.
set -uo pipefail

# Fail closed: without jq (or with unparsable input) every rule below would be skipped.
command -v jq >/dev/null || { echo "guard-git.sh: jq is required (sudo apt install -y jq)." >&2; exit 2; }

input="$(cat)"
cmd="$(jq -r '.tool_input.command // ""' <<<"$input")" || { echo "guard-git.sh: could not parse hook input." >&2; exit 2; }
[[ -z "$cmd" ]] && exit 0

project_dir="${CLAUDE_PROJECT_DIR:-$(jq -r '.cwd // "."' <<<"$input")}"
branch="$(git -C "$project_dir" rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")"

block() {
  echo "Blocked by .claude/hooks/guard-git.sh: $1" >&2
  echo "See AGENTS.md > Never do. If this is genuinely needed, stop and ask Neeraj." >&2
  exit 2
}

# Normalise whitespace for matching.
c=" $(tr -s '[:space:]' ' ' <<<"$cmd") "

# 1. Force pushes and remote deletions.
if [[ "$c" =~ [[:space:]]git[[:space:]]push[[:space:]] ]]; then
  [[ "$c" =~ [[:space:]](-f|--force|--force-with-lease)([[:space:]=]|$) ]] && block "force push is not allowed."
  [[ "$c" =~ [[:space:]](--delete|-d)[[:space:]] ]] && block "deleting remote branches/tags is not allowed."
  [[ "$c" =~ [[:space:]]:[^[:space:]]+ ]] && block "deleting remote refs (push :ref) is not allowed."
  # 2. Pushes targeting protected branches.
  [[ "$c" =~ [[:space:]](main|develop)([[:space:]]|$) ]] && block "pushing to main/develop is not allowed. Open a PR."
  [[ "$c" =~ :(refs/heads/)?(main|develop)([[:space:]]|$) ]] && block "pushing to main/develop is not allowed. Open a PR."
  [[ "$branch" == "main" || "$branch" == "develop" ]] && block "you are on '$branch'; pushes from protected branches are not allowed."
fi

# 3. Commits / merges / rebases while on a protected branch.
if [[ "$branch" == "main" || "$branch" == "develop" ]]; then
  [[ "$c" =~ [[:space:]]git[[:space:]](commit|merge|rebase|cherry-pick|revert)[[:space:]] ]] && \
    block "you are on '$branch'. Create a feature/release/hotfix branch first (/start-ticket)."
fi

# 4. Merging PRs, tag deletion, history rewrites, prod deploys.
[[ "$c" =~ [[:space:]]gh[[:space:]]pr[[:space:]]merge[[:space:]] ]] && block "merging PRs is Neeraj's decision."
[[ "$c" =~ [[:space:]]git[[:space:]]tag[[:space:]](-d|--delete)[[:space:]] ]] && block "deleting tags is not allowed."
[[ "$c" =~ [[:space:]]git[[:space:]](filter-branch|filter-repo)[[:space:]] ]] && block "history rewrites are not allowed."
[[ "$c" =~ [[:space:]]vercel[[:space:]].*--prod ]] && block "production deploys happen via merges to main only."

# 5. Secrets: don't let shell commands read env files (.env.example is allowed).
# A reader command must start a shell segment: start, ; & | ( ` " '
scan="${cmd//.env.example/}"
env_re='(^|[;&|(`"'"'"'])[[:space:]]*(cat|less|more|head|tail|grep|sed|awk|source|\.)[[:space:]]+[^;&|]*\.env(\.[[:alnum:]_-]+)*([[:space:]"'"'"')`;&|<>*]|$)'
[[ "$scan" =~ $env_re ]] && block "reading .env files is not allowed."

exit 0
