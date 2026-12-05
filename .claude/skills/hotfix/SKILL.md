---
name: hotfix
description: Fix a production bug via a Gitflow hotfix branch from main, with a failing test first, and PRs into main and develop.
argument-hint: "PORT-<n>"
disable-model-invocation: true
---

Hotfix for Linear issue $ARGUMENTS.

1. Read the issue (and the linked Sentry issue if present). Confirm with Neeraj that this is a production bug that can't wait for the next release.
2. Next patch version = latest tag + 1 patch. `git fetch origin && git checkout main && git pull --ff-only origin main`, then create `hotfix/<version>`.
3. Write a failing test that reproduces the bug. Show it failing.
4. Apply the smallest fix that makes it pass. No refactors.
5. Bump the patch version in `package.json`, add a CHANGELOG entry, run lint/typecheck/test/build and show the output.
6. Commit `fix(<scope>): <summary> [$ARGUMENTS]`, push (Neeraj approves), and open a PR into `main`.
7. Move the Linear issue to In Review. Tell Neeraj to: merge into `main`, tag `v<version>`, then PR `main` back into `develop`, and resolve the Sentry issue in the new release.
