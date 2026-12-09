# Client app architecture

Architecture for the client app (`apps/mobile/clinai`, one Expo app with React Native Web for patients and doctors, ADR 0002). Ported from Skillin'. Every rule below is enabled from the first commit, with no suppressions.

## Principle

Agents take the shortest path. The architecture makes the shortest path the correct one and enforces it mechanically: every rule below is an ESLint error or a CI structure check with a message that tells the author how to fix the root cause. Soft rules (docs, skills) explain; hard rules enforce. A review comment that repeats becomes a rule.

Two ideas explain most decisions:

- **Born local, promoted on second use.** Components, utils, hooks and state start in their single owner and move to a shared level only when a second owner needs them. "Feature never imports feature" forces the promotion.
- **No generic folders.** No app-level `utils/`, `hooks/`, `helpers/`, `constants/`. Everything belongs to a layer.

## Levels

Dependencies only point down.

```text
apps/<platform>/<app>      the app; knows the business
apps/<platform>/_shared    shared by a platform's apps; knows no business
apps/_shared               shared by client apps, not the backend; React without RN or DOM (hooks, store helpers)
packages/                  shared by front and back; pure TS, no React, no platform
```

`packages/` never imports `apps/`. `apps/_shared` never imports a platform. `apps/<platform>/_shared` never imports an app. `apps/_shared` exists even while nearly empty.

## App layout

Each platform folder holds workspaces, not code: one `_shared` package and one folder per app. Every app is a full project (its own `package.json`, bundler and lint config) and depends on its platform's `_shared` package by name.

```text
apps/mobile/
  _shared/               package @clinai/mobile-shared; imported as `@clinai/mobile-shared/...`
    package.json         libraries it uses are peerDependencies: the app installs them, so native modules exist once
    eslint/              the architecture lint preset every mobile app (and _shared itself) builds its config from
    components/          generic UI (Button, Text, Input…), wraps UI libraries
    theme/               theme contract (types.ts, unistyles.ts), color helpers and motion presets
    infra/
      external/          our wrappers over third-party SDKs (secureStorage, imagePicker, environment…)
      internal/          our own business-agnostic services (snackbar, alert, navigationActions, networkStatus, blurTarget)
  clinai/                package @clinai/mobile: the Expo project (app config, metro, babel, e2e/, scripts/, assets/)
    app/
      root/              App.tsx, providers/, navigation/; mounts infra hosts, maps routes to pages
      pages/             one per screen; composes features and wires their props
      features/
      components/        business UI promoted from a feature's _Element
      data/
        api/             one TanStack hook per endpoint over @clinai/api
        domain/          what knows ClinAI: business hooks and pure business rules shared by several features
        device/          hooks over a device capability that know nothing about ClinAI (imagePicker, documentPicker)
        screen/          the current screen's lifecycle (useGoBack, useBeforeRemove, useIsScreenFocused, useScreenFocusEffect)
        navigation/      useNavigation, navigateWithRef and route pickers; imported only where navigation is allowed
        store/           Redux: client-only state
        utils/           pure helpers that know nothing about ClinAI or the device (format, pagination)
      theme/             this app's theme values (colors, fonts, shadows, springs)
      routes.ts          route names and param types; no imports
```

App root entries (`<app>/app/`) are a closed list: `root`, `pages`, `features`, `components`, `data`, `theme`, `routes.ts`. So are the folders in `data/` and in `infra/`, and `infra/external/` and `infra/internal/` hold only named folders, never loose files. A second app would be a sibling of `clinai/` that depends on `@clinai/mobile-shared`.

The theme shape belongs to `_shared`: `_shared/theme/types.ts` defines `MobileTheme` and `_shared/theme/unistyles.ts` registers it with unistyles. Each app supplies values that satisfy it and adds `../_shared/theme/unistyles.ts` to its `tsconfig.json`. `_shared` type-checks on its own (`npm run typecheck --workspace=@clinai/mobile-shared`).

Order, top to bottom: `root` → `pages` → `features` → `components` → `data` → `_shared` (`infra/internal` → `components` → `infra/external`) → `apps/_shared` → `packages`. Skipping layers downward is allowed, except `infra/external`, which only `infra/internal`, `data/` and `root/` import.

## Features

```text
features/SkillTree/
  Public/                the only importable surface
    SkillTree.tsx        root component mounted by pages
    playLessonCompleted.ts
    types.ts             public props, payloads, results
  _Actions/              navigation action definitions, registration provider, ready keys
  _Store/
  _Hooks/
  _Utils/
  _Constants/            constants and enums
  _Types/
  _Element/              UI pieces
```

`_` means private. From outside a feature only `features/<X>/Public/**` is importable. `Public/` never imports `_Store`.

### Communication

One mechanism, no judgment calls:

1. A feature never imports another feature.
2. What a feature needs from outside comes in as props (callbacks or slots).
3. The page wires those props to the other feature's `Public/` exports.
4. Every public action of a feature is a navigation action, exported from `Public/` as a hook that returns the function: it calls `useRunAction()` and runs a definition from `_Actions/`.

A feature's store exists only while the feature is mounted, so acting on a feature always needs it mounted; `runAction` navigates and waits when it is on another screen and runs immediately when it is already mounted.

```tsx
export function usePlayLessonCompleted() {
  const runAction = useRunAction();

  return (payload: LessonCompletedPayload) => runAction(lessonCompletedAction, payload);
}
```

```tsx
function LessonCompletionPage() {
  const playLessonCompleted = usePlayLessonCompleted();

  return <LessonCompletion onFinished={playLessonCompleted} />;
}
```

Rejected: two mechanisms (direct callbacks vs navigation actions), an event bus, `index.ts` barrels as the public contract.

### Navigation

A feature never navigates to another feature's screen. It exposes a callback (`onProfilePress`); the page wires it to the destination's public action (`openTeacherProfile({ teacherId })`). Params travel in the action payload, never as "selected X" in Redux. `routes.ts` and `data/navigation/` (`useNavigation`, `navigateWithRef`, `getHomeRoute`, `useSelectSpecificLesson`) are imported only by `root/`, `pages/` and a feature's own `_Actions/`. Screen hooks that do not pick a destination live in `data/screen/` and stay allowed everywhere: `useGoBack`, `useBeforeRemove`, `useIsScreenFocused`, `useScreenFocusEffect`.

## Data

| Kind | Examples | Lives in |
| --- | --- | --- |
| Server state | courses, lessons, sessions, progress, user profile | TanStack Query cache only |
| Client state | session kind, theme, language, flags, onboarding step | Redux (`data/store`) |

Server data is never copied into Redux or a feature store. Features update it with `setQueryData`, optimistic updates or invalidation. Inactive queries are garbage-collected after `gcTime` (default 5 minutes); `removeQueries` / `clear()` on logout.

Features use `data/`, never `infra/external`. zustand and TanStack are imported only in `data/`, `_Store/` and the store helpers.

### Query hooks

Each server resource gets a folder in `data/api/<resource>/` with one export per file. These hooks only talk to the server: a flow that chains calls, holds local state or shows a snackbar (uploading a profile picture, syncing lesson progress) is a `data/domain` hook built on them.

| File | Role |
| --- | --- |
| `<resource>Keys.ts` | Key factory: `all`, then one function per variant (`byLesson(id)`, `byCourse(id)`). Every key starts with `all`, so `invalidateQueries({ queryKey: keys.all })` reaches all of them. |
| `use<Resource>Query.ts` | Read hook over `data/api/useQuery`. Returns the data under its own name plus `isLoading` and `isError` (`{ session, isLoading, isError }`), never the raw TanStack result. |
| `use<Resource>Cache.ts` | Write hook over `useQueryClient`: `get`, `upsert` and one function per local change (`appendResponse`), plus `refresh` (`invalidateQueries` with `cancelRefetch: false`) when a screen wants fresh data on entry. Mutations and optimistic updates go through it. |
| `useFetch<Resource>.ts` | Imperative read over `data/api/useFetchQuery` (`queryClient.query`), for a read that code triggers instead of a screen subscribing to it: the skill tree pages, whose arrival the tree animates; the app version check on focus. Returns `{ exec }`. |

`data/api/useQuery` sets the defaults for every query: retries only network and server errors (twice), never throws, takes `enabled` and `staleTime`. `useFetchQuery` uses the same retry policy. Resources that only change through this client (lesson sessions, enrollments, a course's lessons and progress) use `staleTime: Infinity` and are kept current by the cache hook; the screens that showed fresh data on entry call its `refresh` on mount. A list endpoint that returns the detail objects seeds each detail key in its `queryFn` (`useCourseSessionsQuery` fills `byLesson`).

Server data lives in the cache, never copied into Redux or a feature store. When a read depends on app state, a `data/domain` hook joins them: `useSelectedCourseLessons` takes the selected course id from Redux and the lessons from `useCourseLessonsQuery`; `useSelectedCourseCache` does the same for imperative reads and writes. The `QueryClient` lives in `data/api/query/queryClient.ts`, and `userService` clears it whenever a different user starts a session or the session ends.

Values derived from cached data (answered checkpoints, scrubber markers) are computed in a `data/domain` hook over the query hook, not stored.

Non-React code (a module-level store, a navigation action) never reads the cache: the hook that calls it reads the data and passes it in.

### Mutation hooks

`data/api/useMutation` is per app: mobile's adds the error snackbar and the network status modal, the admin's adds nothing. Both return the same shape, never the raw TanStack result:

| Field | Meaning |
| --- | --- |
| `run(variables, options?)` | Fires the mutation. `options` takes `onSuccess(data)`, `onError(error)` and `onSettled()` for this call. |
| `exec(variables)` | Fires it and returns the promise. |
| `data` | The last result. |
| `isPending`, `isError`, `isSuccess`, `error` | The mutation state. |

A mutation hook (`use<Action>.ts` in mobile, `use<Action>Mutation.ts` in the admin) returns that result as is: `return useMutation({ mutationFn, onSuccess })`. A mutation without variables is called as `run()` or `exec()`.

### Persistence

- Persistence is declarative. Nobody writes storage by hand.
- Redux: each slice lists its persisted fields with a storage key and a zod schema (`<slice>PersistedFields.ts`). A middleware in `data/store/` saves the fields that changed, and `root/` hydrates them at startup.
- TanStack: queries listed in `data/api/query/persistedQuerySchemas.ts` are persisted with TanStack's cache persister. On restore, each query's data is validated against its schema and dropped if it fails.
- The user profile is server state: the `userKeys.me()` query. Redux keeps only the session identity (`sessionUserId`). Components read the profile with `useCurrentUserQuery`, services with `currentUserCache`.
- `root/` waits for both restores before starting the session.
- Features never persist. State that must survive an app restart is app state.
- Storage is `infra/external/secureStorage`, a plain string key-value store over expo-secure-store. Types and validation belong to the consumer. Only `data/store/`, `data/api/query/` and `infra/` import it.

### Where data code goes

Each `data/` folder is defined by what it imports, so the imports a file needs decide where it lives. Take the first that applies:

1. It picks a destination screen (`@react-navigation`, `routes.ts`): `data/navigation`.
2. It follows the current screen's lifecycle: `data/screen`.
3. It knows ClinAI: it imports `data/api`, `data/store`, another `data/domain` folder, `@clinai/api` or `@clinai/domain`. `data/domain`.
4. It wraps a device capability (`infra/external`, `infra/internal`): `data/device`.
5. Nothing above: `data/utils`.

A pure business rule over its own types (the question tree's navigation, say) imports nothing yet belongs in `data/domain`. The test: would it change if the product changed? Such a folder is listed in `pureDomainFolders` in `scripts/ci/client-structure.mjs`.

## Infra

`infra/` holds everything that knows nothing about the business. `external/` is what wraps third-party code, `internal/` is ours.

- **`infra/external`**: our functions over external SDKs that do I/O (network, disk, OS, third-party services). Calls go through `tryCatch` from `@clinai/utils`; errors are reported and returned typed, never swallowed.
- **`infra/internal`**: our own plumbing. Services follow the feature shape (`Public/` + `_` folders) so they can be extracted to standalone packages by moving the folder. See [Services](#services).
- `infra/` imports nothing from `data/`, `features/`, `pages/` or `root/`. `infra/external` never imports `infra/internal`.

### External libraries

Allowlist, not denylist (`boundaries/external`). Only `infra/external`, `_shared/components` and `root/` (which mounts library providers) import arbitrary packages. Elsewhere:

| Package | Allowed in |
| --- | --- |
| `react`, `react-native`, `react-native-reanimated`, `react-native-worklets`, `react-native-gesture-handler`, `react-native-unistyles` | everywhere |
| `zustand`, `@tanstack/react-query` | `data/`, `_Store/`, store helpers |
| `@clinai/*` | per level rules |

### Services

Every service has the same shape:

```
infra/internal/alert/
  Public/
    AlertProvider.tsx   wraps the app, owns the store, renders the alert
    useAlert.ts         the API: { open, close }
    types.ts
  _Store/
  _Element/
```

- The Provider owns the service store (`createScopedStore`) and renders what it says. `root/` mounts it once, around the whole app.
- The API is a hook that reads that store (`useAlert`, `useSnackbar`, `useRunAction`). Outside the Provider it throws a named error.
- A service that uses another goes inside it in `root/` (`root/providers/ServiceProviders.tsx`): `BlurTargetProvider` > `SnackbarProvider` > `NetworkStatusProvider` > `AlertProvider` > `NavigationActionsProvider`. They sit right under `SafeAreaProvider`, above the API and React Query providers, because `useMutation` already needs the snackbar and network status. NavigationActions closes the alert and the snackbar before navigating, through their `Public/` hooks.

**Snackbar and Alert.** Same pattern, different UI. `alert.open({ title, subtitle, tone, buttons })` / `snackbar.open({ text, type, duration, buttons })`. One at a time; opening replaces the current one. Buttons close it after `onPress` unless `keepOpen`. Callbacks live in the service store next to the content. Features never render their own confirmation modal.

**Navigation actions.**

- The receiving feature defines the action in `_Actions/` with `defineAction({ type, beforeRun: { requiresClearScreen, prepare, getReadyKey }, run })`. `prepare` navigates (it may use `routes.ts`); `run` receives the payload and the feature's context plus an abort `signal`.
- While mounted, the feature registers through a hook in `_Actions/` that its root component calls: `useRegisterActions(actions, context)` and `useScreenReady(key, isReady)`.
- The public action is a hook in `Public/` that returns `(payload) => runAction(definition, payload)`; the page wires it to the caller's prop.
- Lifecycle: queued (one action at a time) → wait for the navigator → clear the screen if requested → `prepare` → wait until the feature is registered and ready → `run`. Result: `confirmed` (with data), `cancelled` (run chose not to continue) or `aborted` with `expired` (not ready within the TTL), `unmounted` (signal aborted) or `failed` (run threw).

## Stores

Same shape for features and components. `_Store/` has five required files:

```text
_Store/
  store.ts        createXStore + initial state; createStore only inside the factory
  Provider.tsx    one call to createScopedStore
  selectors.ts    export const xSelectors = { getPhase, … }   read only
  reducers.ts     export const xReducers = { setPhase, … }    curried immer mutators
  types.ts        state and store types (exception to _Types/)
```

```ts
export const lessonCompletionReducers = {
  setPhase: (phase: LessonCompletionPhase) => (state: LessonCompletionState) => {
    state.phase = phase;
  }
};

export const {
  Provider: LessonCompletionProvider,
  useSelector: useLessonCompletionSelector,
  useDispatch: useLessonCompletionDispatch,
  useStoreApi: useLessonCompletionStoreApi
} = createScopedStore('LessonCompletion', createLessonCompletionStore);
```

- The store instance is created by its Provider and dies with it. No module-level singletons.
- Only `reducers.ts` assigns to `state`; `selectors.ts` only reads; `store.ts` only creates.
- Navigation actions receive `dispatch` / `getState` of the mounted instance through the registration context.

### Helpers (`apps/_shared`)

| Helper | Used by | For |
| --- | --- | --- |
| `createScopedStore(name, createXStore)` | features (always), components with internal state | state that changes inside |
| `createCompoundComponentContext<T>(name)` | compound components, feature Roots, root providers (`ApiClient`) | values the Root receives as props (`error`, `disabled`, `variant`, navigation callbacks) |

Both throw a named error when used outside their Provider. `useOptionalContext` is the one exception: it returns `null` outside the Provider, for a component that also works standalone (`PresenceView` outside `AnimatePresence`). Never sync props into a store. Raw `createContext` is banned everywhere.

## Feature views

Views are `_Element/**` and the root component in `Public/`.

- No `useEffect`: effects live in a named hook in `_Hooks/` (`useCelebrationTimer`).
- At most one `dispatch` per function, never inside a conditional. Sequences or decisions go to a named hook (`useFinishLesson`).
- `useState`, local handlers and calculations are allowed. No mandatory controller per feature or per view: a hook exists only when it holds real logic.

## Components

- Placement: born in a feature's `_Element/`, promoted to `<app>/components/` on second use, `apps/mobile/_shared/components/` when business-agnostic.
- Shape: `Public/` (assembled component plus parts, public logic hook like `useSelect`, `types.ts`) + `_Element/` (default UI parts) + `_Store/ _Hooks/ _Utils/ _Constants/ _Types/`.
- Logic is split from UI (headless): another app can render its own UI over the same hook. Pure presentational components (`Text`, `Box`) have no hook.
- Composition is compound components. Three usage levels: `<Select />` (assembled), `<Select.Root>` + parts, `useSelect()` + own UI.
- View rules (stricter than features): no `useState` / `useReducer` / `useEffect`; every `on*` JSX prop comes from the logic hook or the compound context (no inline or local functions); views declare only variables that come from hooks; customization goes into the hook's params (`useSelect({ onOpen })`). Animations (reanimated) count as UI and are allowed in views.
- The assembled `Public/<Component>.tsx` calls no hooks; it only composes parts.

## Theme

- `apps/mobile/_shared/theme/` owns the theme contract: `MobileTheme` in `types.ts` and its unistyles registration in `unistyles.ts`, plus app-agnostic helpers (`color/`, `motion/`). Each app owns its theme values in `<app>/theme/`; `root/unistyles.ts` merges them and calls `StyleSheet.configure`, which type-checks them against the contract. A new theme key goes into `MobileTheme` first.
- Unistyles updates styles natively without React re-renders, so the theme is never React state or a per-component prop.
- Styles use `StyleSheet.create((theme) => …)`. `useTheme()` is for third-party props that need a color. Variations use unistyles `variants`.
- Values from `<app>/theme/` are imported only by `root/`, which merges colors and tokens into the unistyles theme. Code reads them as `theme.spacing.screen`, `theme.tone.successSurface`, `theme.shadow.medium` and `theme.motion.overlaySpring`. A Reanimated layout builder is not a theme value: `LAYOUT_SPRING_TRANSITION` lives in `_shared/theme/motion/`.
- A library that features or app components need goes through a `_shared/components/<Lib>/Public/` entry point (`Skia`, `BlurView`, `BottomSheet`, `Video`, `StatusBar`, `SafeAreaView/useSafeAreaInsets`) or a service (`haptics`); `data/` uses an `infra/external` module instead.

## Types

- Private types go in `_Types/`, one per file, plain `.ts` with only `type` / `interface`, imported with `import type`.
- Enums are values: they go to `_Constants/`.
- Exceptions: `_Store/types.ts` and `Public/types.ts`.
- Not `.d.ts`: the root `skipLibCheck: true` also skips our own declaration files (errors silently become `any`), TypeScript has no option to skip only `node_modules`, and disabling it surfaces ~50 errors in 12 dependencies. A separate CI `tsc` pass would work but editors would not flag errors.

## Rules

### Structure script (CI, `scripts/ci/`)

| Id | Checks | Message |
| --- | --- | --- |
| E1 | App root holds only `root`, `pages`, `features`, `components`, `data`, `theme`, `routes.ts` | This folder does not exist in an app. Everything belongs to a layer. |
| E2 | Feature, component and service roots hold only `Public/` and the known `_` folders | A feature has `Public/` and private `_` folders. Nothing else goes at its root. |
| E3 | Every `_Store/` has `store.ts`, `Provider.tsx`, `selectors.ts`, `reducers.ts`, `types.ts` | This store is missing `<file>`. |
| E4 | `data/` holds only `api`, `device`, `domain`, `navigation`, `screen`, `store`, `utils` (web: `api`, `domain`) | `data/` only holds `<kinds>`. |
| E5 | `infra/` holds only `external` and `internal`; neither holds loose files | Infra code lives in a named folder, never loose at this level. |
| E6 | Every `data/domain/<folder>` has a file that imports ClinAI (`data/api`, `data/store`, another domain folder, `@clinai/api`, `@clinai/domain`), unless listed in `pureDomainFolders` | No file here knows ClinAI. Move it to `data/utils`, `data/device` or `data/screen`. |

Structure checks are a script, not ESLint: ESLint lints existing files one at a time and its cache does not re-lint siblings when a file is deleted.

### ESLint

| Id | Forbids | Message |
| --- | --- | --- |
| L1 | Importing an upper level (`packages` → `apps`, `apps/_shared` → platform, platform `_shared` → app) | Shared code does not know who uses it. Move this down to `_shared`. |
| L2 | Importing an upper layer inside an app | Dependencies only point down. |
| L3 | A feature importing another feature | A feature does not know other features. Declare a prop and let the page wire it. |
| L4 | Importing anything outside `Public/` from outside a feature, component or service | Only `Public/` is importable from outside. Expose what you need in `Public/`. |
| L5 | `Public/` importing `_Store` | Public code does not write the store directly: go through an action in `_Actions/`. |
| L6 | External packages outside the allowlist | Use this library through `infra/external`. Add the missing function there. |
| L7 | zustand / TanStack outside `data/`, `_Store/` and the helpers | Read data through `data/` hooks. |
| L8 | `infra/external` outside `infra/internal`, `data/`, `root/` | A feature does not talk to external libraries: use `data/` or `infra/internal`. |
| L9 | `infra/` importing app code | `infra` knows nothing about the business. |
| L10 | `routes.ts` / `data/navigation/` outside `root/`, `pages/`, `features/*/_Actions/` | A feature does not navigate to other screens. Declare a prop and let the page wire it to the destination's public action. |
| L11 | Raw `createContext` | Use `createScopedStore` or `createCompoundComponentContext`: they fail clearly outside their Provider. |
| L12 | Assigning to `state` outside `reducers.ts`; anything but reads in `selectors.ts` | Only reducers write state. |
| L13 | `createStore` outside the factory in `_Store/store.ts` | The store is born with its Provider: do not create it at module level. |
| L14 | `useEffect` in a view | Move the effect to a named hook in `_Hooks/`. |
| L15 | More than one `dispatch` per function in a feature view, or one inside a conditional | This view coordinates several writes: that is logic. Move it to a named hook. |
| L16 | In component views: `useState`, `useReducer`, local functions, `on*` props not coming from the hook | This is a view: state and events come from the component's hook. |
| L17 | Hook calls in the assembled `Public/<Component>.tsx` | The assembled component only composes parts. |
| L18 | In `_Types/`: values, functions, enums, more than one type per file; non-`import type` imports of them | `_Types/` holds one type per file. Enums go to `_Constants/`. |
| L19 | Importing theme colors, shadows or spacing outside `root/` | Read the theme with `StyleSheet.create((theme) => …)`. |
| L20 | `infra/external/secureStorage` outside `data/store/`, `data/api/query/` and `infra/` | Persist by marking the Redux field or the persisted query, not by hand. |
| L21 | Any comment except tool directives (`eslint-*`, `@ts-*`, `prettier-ignore`, `@generated`) | Name, structure and types explain the code. Rename or extract instead. |
| L22 | A read hook in `data/api/` (`useGet*`, `useFetch*`, `use*Query`) built on `useMutation` | A read is a query: build it on `useQuery` and keep the data in the cache. |
| L23 | In `data/api/<resource>/`: UI services (`infra/internal`), `useState`, `useReducer`, `useRef`, `useEffect` | A `data/api` hook only talks to the server. The flow around it goes to a `data/domain` hook. |
| L24 | `.value` on a Reanimated shared value, read or written (mobile, needs type information; autofixes) | The React Compiler cannot follow `.value`: read with `.get()`, write with `.set()`. |
| L25 | `react-hooks/refs` and `react-hooks/immutability` (React Compiler rules) | A component that reads a ref while rendering or mutates a hook value is skipped by the compiler. A value a worklet reads is a shared value; a value that must re-render is state; never an effect to sync them. A subscription effect reads the latest callback through `useEffectEvent` (never inside a Skia `<Canvas>`, whose reconciler lacks it). |
| L26 | In `data/utils`: `data/api`, `data/domain`, `data/store`, `@clinai/api`, `@clinai/domain`, `infra/` | `data/utils` knows nothing about ClinAI or the device. Move this to `data/domain` or `data/device`. |
| L27 | In `data/device`: `data/api`, `data/domain`, `data/store`, `@clinai/api`, `@clinai/domain` | `data/device` wraps a device capability and knows nothing about ClinAI. Move this to `data/domain`. |
| L28 | In `data/screen`: what `data/device` forbids, plus `data/navigation` | `data/screen` only follows the current screen's lifecycle. Navigating lives in `data/navigation`. |

Not lintable, left to review: business logic without hooks inside component views (inline calculations), whether a prop is logic or configuration.

### Where the rules live

- Boundaries (L1–L10, L19, L20, L26–L28): `apps/mobile/_shared/eslint/boundaries.js`, with `eslint-plugin-boundaries` policies.
- Config restrictions and custom rules (L11–L18, L21–L23): `apps/mobile/_shared/eslint/architecture.js` and the custom rules shared by every client app in `apps/_shared/eslint/plugin.cjs`. L24 runs in the type-aware block of `apps/mobile/_shared/eslint/base.js`; L25 comes from `eslint-plugin-react-hooks` in both apps' `eslint.config`.
- Each preset is a factory: an app's `eslint.config` passes its own folder (`boundaries({ files, appDir })`, `architecture({ appDir: 'app' })`), and `_shared/eslint.config` builds the same preset without an app. The ESLint `node` resolver runs with `preserveSymlinks: false`, so `@clinai/mobile-shared/...` resolves to `apps/mobile/_shared/...` and boundaries checks it as the `_shared` elements, not as an external package.
- Structure (E1–E3): `scripts/ci/client-structure.mjs`, run by `npm run all:lint`. Its `CLIENTS` list gives the app's folder and the entries its root allows.

## No suppressions

Every rule is an error from the first commit. There is no ESLint bulk-suppressions file and no structure baseline: a violation is fixed, never listed.

The store helpers (`@sharedLibs/Store/createScopedStore`, `@sharedLibs/Store/createCompoundComponentContext`) live in `apps/_shared/libs/Store`; they are ported from Skillin' with the first store.

## Open items

- The paginated-list wrapper in `data/api/`.
