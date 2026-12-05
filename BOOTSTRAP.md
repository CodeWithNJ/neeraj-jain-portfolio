# BOOTSTRAP — PORT-1 (one-time setup)

Delete this file in the last commit of PORT-1 once everything below is done.

## 0. Prerequisites (Ubuntu / WSL)

```bash
sudo apt install -y jq unzip      # hooks need jq
```

## 1. Put the kit on the feature branch

```bash
cd ~/code/neeraj-jain-portfolio
git checkout develop && git pull
git checkout -b feature/PORT-1-agent-kit
# unzip the kit here (see the chat for the exact command)
chmod +x .claude/hooks/*.sh
git add -A
git commit -m "chore(agent): add agent kit - AGENTS.md, Claude settings, hooks, skills, CI [PORT-1]"
```

## 2. Connect MCP servers

`.mcp.json` is already in the kit, so skip `claude mcp add`.

```bash
claude
```

Approve the project MCP servers when prompted, then run `/mcp` → Authenticate **linear**, then **sentry**. Run `/status` and check that "Shared project settings" is listed.

## 3. Bootstrap prompt (paste into Claude Code)

```text
We are on branch feature/PORT-1-agent-kit for Linear issue PORT-1. Read AGENTS.md, CLAUDE.md, BOOTSTRAP.md and the PORT-1 issue (Linear MCP) first. Use plan mode and show me the plan before running anything.

Goal: scaffold the Next.js app into this repo without overwriting any kit file, wire up quality tooling and Sentry, and fill every TODO(claude-code).

1. Scaffold with create-next-app (latest) into a temporary directory OUTSIDE the repo (TypeScript, ESLint, Tailwind, App Router, src/ directory, import alias @/*, npm). Then copy its files into the repo, skipping any file that already exists here (AGENTS.md, CLAUDE.md, .claude/, .github/, docs/, .mcp.json, .env.example, .gitattributes). Merge its .gitignore with ours and make sure it ignores .env*, .env.sentry-build-plugin and .claude/settings.local.json but NOT .env.example.
2. Create .nvmrc with the newest Node major that Vercel currently supports (check Vercel's docs, cite the page), and set "engines.node" in package.json to match.
3. Add scripts: "typecheck": "tsc --noEmit", "test": "vitest run", "format": "prettier --write .". Install Vitest, @testing-library/react, @testing-library/jest-dom, jsdom, @vitejs/plugin-react and Prettier as devDependencies (ask me before installing; list exact packages). Add a vitest config and one real smoke test for the home page.
4. Make sure `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` all pass. Show the output.
5. Do NOT run the Sentry wizard yourself. Stop and tell me to run `npx @sentry/wizard@latest -i nextjs` in my own terminal (it needs my login). After I confirm, review what it changed, make sure sendDefaultPii is false, DSN comes from env vars, environment/release are set per docs/observability.md, and no token was written into a committed file.
6. Fill every <!-- TODO(claude-code) --> in AGENTS.md and docs/architecture.md with facts from the real repo. Delete lines that aren't true. Keep AGENTS.md under 150 lines.
7. Run the Kit check below and report each result as PASS/FAIL with evidence.
8. Then run /finish-feature.

Rules: commit in small Conventional Commits with [PORT-1]. Never commit to main/develop. Ask before any install or push.
```

## 4. Kit check (Claude runs these; you watch)

| Check                                 | Expected                                           |
| ------------------------------------- | -------------------------------------------------- |
| `git push origin develop` (as a test) | Blocked by guard-git.sh                            |
| `git push --force`                    | Blocked                                            |
| `gh pr merge 1`                       | Blocked                                            |
| `cat .env.local`                      | Blocked                                            |
| Edit any .tsx file                    | Prettier/ESLint ran (file reformatted)             |
| Break a type on purpose, end turn     | Stop hook blocks with typecheck error; then revert |
| `/mcp`                                | linear + sentry connected                          |
| PR into develop                       | CI "verify" and "branch-name" jobs run green       |

## 5. Manual setup (you, in browsers)

1. **Vercel**: Import the GitHub repo → Framework: Next.js → Settings → Git → Production Branch = `main`. Add env vars: `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT` (all envs) and `SENTRY_AUTH_TOKEN` (Production + Preview, marked Sensitive).
2. **Domain**: buy `neerajjain.dev`, add it in Vercel → Domains, set the DNS records Vercel shows. `.dev` is HTTPS-only; Vercel issues the certificate automatically.
3. **Sentry**: project `nj-personal-portfolio` (platform: Next.js) in org `nj-pc`, created by the wizard. Set `SENTRY_ORG=nj-pc` and `SENTRY_PROJECT=nj-personal-portfolio` in Vercel.
4. **GitHub ruleset** on `main` and `develop`: after the first CI run, add "Require status checks: verify, branch-name".
5. **Linear**: Settings → Integrations → GitHub → connect repo so PRs auto-link and move issues.
