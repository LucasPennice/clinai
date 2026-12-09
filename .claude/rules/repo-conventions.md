# Repo conventions

- Issues and tickets are written in Spanish, drafts included. PR titles, commits and code stay in English. Plans and chat replies follow the user's language.
- The default `gh` account can see `LucasPennice/clinai`; no `GH_TOKEN` prefix is needed.
- Every `package.json` pins exact dependency versions. `expo install` writes `~`; fix it by hand (`scripts/ci/exact-versions.mjs` enforces it).
- Opening a PR is not gated on Maestro being green: there is no e2e hook in this repo.
