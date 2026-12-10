---
name: maestro-e2e
description: Maestro e2e flows for the ClinAI app under apps/mobile/clinai/e2e/Maestro, run on the web build in Chromium. Use when creating, editing or running a Maestro flow, adding the testIDs a flow needs, or when a flow cannot find an element or reach the app.
---

# Maestro e2e (web build)

Flows drive the **web build** of `apps/mobile/clinai` in Chromium; iOS is verified with Argent, not Maestro (`run-mobile` skill). A feature or bugfix that changes a user flow adds or updates its flow (`no-tests` rule). A flow is done when it passes twice in a row on a fresh load. The Definition of Done asks for the flow green on the web build; opening a PR is not gated on it, and CI runs the suite in a non-blocking workflow (`.github/workflows/e2e-web.yml`) once the first flow exists.

## Layout

```text
apps/mobile/clinai/e2e/Maestro/
  config.yaml            excludeTags: [helper]
  flows/<Area>/*.yaml    scenarios by area and use case (flows/Patient/pre_screening.yaml, flows/Doctor/seal_diagnosis.yaml)
  helpers/app/*.yaml     reusable steps, tagged `helper`
```

- Every scenario opens the web build's URL (the base URL comes from the runner's `env`, never hardcoded).
- A helper has `tags: [helper]` and is only reached through `runFlow`, never run on its own.
- `tags: [seed:<name>]` names the data state a flow expects. Seeds build on the personas of the base seed (issue #4).
- The first flow adds the npm script `e2e:web` at the repo root (builds the web app, starts the backend and runs the suite), which the CI workflow calls.

## Rules

1. Target elements by `testID` (`tapOn: { id: ... }`, `extendedWaitUntil: { visible: { id: ... } }`), not by copy: text comes from `@clinai/i18n` and changes. On web, React Native Web renders `testID` as `data-testid`.
2. Add the `testID` to the component the flow needs (`login-submit-button` in `pages/Login.tsx`). Name: kebab-case, screen or action first.
3. Start each scenario from a known state: a fresh page load, logged out unless a helper logs in.
4. Wait with `extendedWaitUntil` and a timeout (`30000` for cold screens, `60000` after login or work done by the worker), never fixed sleeps.
5. A target that matches one of several screens takes alternation: `id: "patient-home-screen|consent-screen"`.
6. Helpers do not open the app; the scenario owns the launch.
7. Flows that depend on asynchronous work (clinical summary, image interpretation) wait for the visible state the worker produces, against the mocks.

## Run

One flow while writing it: start the backend and the web build (`run-mobile` skill), then the Maestro MCP `run` with `files` (or `dir` with `exclude_tags: ["helper"]`) and `env` with the base URL and the persona credentials; `inspect_screen` shows the ids on screen.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| A flow cannot find an element by `id` | The `testID` is not on the rendered component, or the web build is stale | Check the ids with Maestro MCP `inspect_screen`, add the `testID` to the rendered component, and rebuild the web app |
| A flow breaks after a copy change | It targets text, which comes from `@clinai/i18n` and changes | Target the element by `testID` |
| A tap lands before the screen is ready, or the flow passes only on some runs | Fixed sleeps, or a tap on a screen that is still loading | Wait with `extendedWaitUntil` and a timeout |
| On web, an input with an accessible label is not found by its `id` | Maestro's web driver takes the element's `id`, then its `aria-label`, before `data-testid`; a labelled `TextInput` exposes the label as its id | Give the input `nativeID` equal to its `testID` (`TextField` does): React Native Web renders it as the HTML `id`, which wins |
