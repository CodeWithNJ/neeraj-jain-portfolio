---
name: release
description: Prepare a Gitflow release branch from develop with version bump and changelog, and open PRs into main and back into develop.
argument-hint: "X.Y.Z"
disable-model-invocation: true
---

Prepare release $ARGUMENTS.

1. Validate `$ARGUMENTS` is SemVer and greater than the latest tag (`git tag --sort=-v:refname | head -1`). If no version was given, propose one from the commits since the last tag (feat = minor, fix = patch, breaking = major) and ask.
2. `git fetch origin && git checkout develop && git pull --ff-only origin develop`, then create `release/$ARGUMENTS`.
3. Bump `version` in `package.json` (no other changes). Update `CHANGELOG.md` from Conventional Commits since the last tag, grouped by type, with Linear IDs.
4. Run lint, typecheck, test, build. Show the output.
5. Commit `chore(release): v$ARGUMENTS`, push the branch (Neeraj approves).
6. Open a PR into `main` titled `Release v$ARGUMENTS` with the changelog.
7. Tell Neeraj the remaining manual steps, in order:
   - Merge the PR into `main`.
   - Tag: `git checkout main && git pull && git tag -a v$ARGUMENTS -m "v$ARGUMENTS" && git push origin v$ARGUMENTS`
   - Open and merge a PR from `main` (or the release branch) back into `develop`.
   - Confirm the Vercel production deploy and the new release in Sentry.
     Never tag, merge or deploy yourself.
