---
name: start-ticket
description: Start work on a Linear PORT ticket - read it, branch from develop using Gitflow naming, post a plan to Linear. Use when beginning any new ticket.
argument-hint: "PORT-<n>"
disable-model-invocation: true
---

Start work on Linear issue $ARGUMENTS.

1. Read the issue with the Linear MCP server (title, description, acceptance criteria, comments). If acceptance criteria or a test plan are missing, stop and ask Neeraj to add them; don't invent them.
2. Make sure the working tree is clean (`git status`). If not, stop and report.
3. Sync and branch:
   - `git fetch origin`
   - `git checkout develop && git pull --ff-only origin develop`
   - Create `feature/<ID>-<short-kebab-slug>` (3-5 words from the title). Bug fixes found in production use `/hotfix` instead.
4. Explore the relevant code in plan mode. Then write a plan: files to change, tests to add first, risks, and anything out of scope.
5. Post the plan as a comment on the Linear issue and move the issue to In Progress.
6. Show Neeraj the plan and wait for "go" before writing code.
7. Implementation order: failing tests first (confirm they fail), then code until green. Keep the diff under ~300 lines; propose a split if it will be bigger.
