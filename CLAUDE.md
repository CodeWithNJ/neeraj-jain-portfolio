@AGENTS.md

## Claude Code specifics

- Use plan mode for anything touching more than 2 files, anything with a visual or aesthetic outcome (even a single file), or anything you're unsure about. Skip it only for one-line fixes with no visual outcome.
- Workflow skills: `/start-ticket`, `/finish-feature`, `/release`, `/hotfix`, `/triage-sentry`. Use them instead of improvising git or Linear steps. If one is missing or errors, stop and say so; never improvise what it would have done.
- Before opening a PR, run the `code-reviewer` subagent on the diff and fix blocking findings.
- Delegate broad codebase searches to a subagent to keep the main context clean.
- Run `/clear` between unrelated tickets.
- A Stop hook runs typecheck, lint and tests when files changed. If it blocks you, fix the cause; never bypass it.
