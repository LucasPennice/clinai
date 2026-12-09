# UI Prototype (mobile)

Mount the UI **on the real screen in `apps/mobile`**, with fake data, and switch between variants from a floating dev-only bar. The user flips through them on the simulator or their phone, picks one (or steals bits from each), then the rest is thrown away.

If the question is about logic/state rather than what something looks like, this is the wrong branch. Use [LOGIC.md](LOGIC.md).

## Pick the mode

- **Design variants** (no design yet): 2–3 **structurally different** takes on the UI. Different layout, information hierarchy, primary affordance; not different colours. Cap at 5: past that it's noise.
- **State variants** (there is a Figma design): **one** UI faithful to the design (read the `figma-design-to-code` skill before calling the Figma MCP), and the variants are the data states it must survive: empty, loading, error, long texts, many items, missing optional fields, plus anything the ticket makes special (e.g. each lesson state). This answers "is the UI right?" even when the design is settled: the design shows the happy path, the variants show the rest.

Write the plan in one line at the top of the host file:

> "Three design variants of the course card on the lesson path, switchable from the prototype bar."

## Where it lives

Inside the real host: the screen or section where the UI will live, with its real header, neighbours and density. A UI alone in an empty screen hides the problems a populated one would expose. Only when there's genuinely no host yet, add a throwaway route following the app's existing navigation convention, named with `Prototype` in it.

- Variants: `Variant<A|B|C>.tsx` (or `State<Name>.tsx`) next to the component being prototyped.
- Fake data: one `prototypeData.ts` next to them, typed with the real response / domain types.
- Follow the project's styling system so the variants are judged fairly: `StyleSheet.create((theme) => …)` from `react-native-unistyles` with theme tokens, existing components (`Button`, `Text`, `Container`, `Layout`). Skip the rest of the polish.

## Wire them together

The host owns the current variant in local state and renders one at a time:

```tsx
// pseudo-code
const [variant, setVariant] = useState(VARIANTS[0]);

return (
  <>
    {variant === 'A' && <VariantA data={PROTOTYPE_DATA} />}
    {variant === 'B' && <VariantB data={PROTOTYPE_DATA} />}
    <PrototypeSwitcher variants={VARIANTS} current={variant} onChange={setVariant} />
  </>
);
```

In a real host keep everything around the prototyped subtree untouched; only that subtree swaps.

## The floating switcher

One shared `PrototypeSwitcher` component (only on the prototype branch): an absolutely positioned pill at the bottom centre, above the safe area, with:

- **Previous** and **next** buttons (`Button` from `@skillin/mobile-shared/components/Button/Public/Button`), wrapping around.
- **Label**: the variant key and its name, e.g. `B · Timeline`, or `Error` in state mode.
- Rendered only when `__DEV__`, so a stray merge can't ship it.
- Visually distinct from the design (high-contrast pill, shadow) so it's obviously not part of what's being judged.

## Hand it over

Tell the user which screen to open and how to get there. Also take a screenshot of each variant from the simulator (Argent `screenshot` after switching), light and dark, and show them in chat, so they can judge without driving the app. The interesting feedback is usually **"the header from B with the list from C"**, which is the actual design they want.

## Capture the answer and clean up

Once a variant has won, capture the answer (which variant and why) and the prototype as [SKILL.md](SKILL.md) describes. Rewrite the winner properly in the working branch; the variants, fake data and switcher stay only on `prototype/<slug>`.

## Anti-patterns

- **Variants that differ only in colour or copy.** That's a tweak, not a prototype. Real design variants disagree about structure.
- **State mode with only the happy path.** The point is the states the design didn't draw.
- **Sharing too much code between variants.** A shared header is fine; a shared layout defeats the point.
- **Wiring variants to real API calls or mutations.** Fake data only: the question is "what should this look like", not "does the backend work".
- **Promoting the prototype directly to production.** It was written under prototype constraints. Rewrite it properly when you fold it in.
