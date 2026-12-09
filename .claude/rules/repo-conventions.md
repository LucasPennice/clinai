# Repo conventions

- Issues and tickets are written in Spanish, drafts included. PR titles, commits and code stay in English. Plans and chat replies follow the user's language.
- Prefix each `gh` call that writes (issues, labels, PRs, projects) with `GH_TOKEN=$(gh auth token --user LucasPennice)`: the default account can read the repo but not write to it. Project: https://github.com/users/LucasPennice/projects/3.
- Every `package.json` pins exact dependency versions. `expo install` writes `~`; fix it by hand (`scripts/ci/exact-versions.mjs` enforces it).
- Opening a PR is not gated on Maestro being green: there is no e2e hook in this repo.
- `git push` needs the same account: `git -c credential.helper= -c "credential.helper=!f() { echo username=LucasPennice; echo password=$(gh auth token --user LucasPennice); }; f" push`.
- Monorepo commands from the root: `npm run all:lint` (exact versions, client structure, root ESLint, every workspace's lint; also the pre-commit hook), `npm run all:typecheck`, `npm run infra:up` / `infra:down` (Postgres and Redis with `docker compose`). Local config goes in `.env` from `.env.example`; the repo is public, so no secrets in commits.
