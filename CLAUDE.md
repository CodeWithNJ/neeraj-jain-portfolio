@AGENTS.md

## Claude Code specifics

- Use plan mode for anything touching more than 2 files or anything you're unsure about. Skip it for one-line fixes.
- Workflow skills: `/start-ticket`, `/finish-feature`, `/release`, `/hotfix`, `/triage-sentry`. Use them instead of improvising git or Linear steps.
- Before opening a PR, run the `code-reviewer` subagent on the diff and fix blocking findings.
- Delegate broad codebase searches to a subagent to keep the main context clean.
- Run `/clear` between unrelated tickets.
- A Stop hook runs typecheck, lint and tests when files changed. If it blocks you, fix the cause; never bypass it.
