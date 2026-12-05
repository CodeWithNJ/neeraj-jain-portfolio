---
name: finish-feature
description: Verify, review and open a PR into develop for the current feature branch, and move the Linear issue to In Review.
disable-model-invocation: true
---

Finish the current feature branch.

1. Confirm the branch matches `feature/PORT-<n>-*` and extract the ticket ID. If not, stop.
2. Run and show the output of: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`. Fix failures at the root cause. Never weaken or delete tests.
3. Re-read the Linear issue and check every acceptance criterion against the diff (`git diff origin/develop...HEAD`). List each criterion as met / not met with evidence.
4. Run the `code-reviewer` subagent on the diff. Fix all blocking findings; list non-blocking ones in the PR.
5. Make sure commits follow Conventional Commits with `[PORT-<n>]`. Don't rewrite pushed history.
6. Push the branch: `git push -u origin <branch>` (Neeraj approves the push).
7. Open the PR into `develop` with `gh pr create --base develop`, title `PORT-<n>: <summary>`, body filled from `.github/pull_request_template.md` including the test output and the Vercel preview note.
8. Move the Linear issue to In Review and comment the PR link.
9. Stop. Neeraj reviews and merges.
