# Design to Code — Sondhan Mobile

It defines how to turn the approved designs into React Native screens that closely match them.

**Goal:** strict pixel mapping. Each screen must reproduce its Claude Design reference exactly, built from shared tokens and components so it stays maintainable.

**Pixel-fidelity standard** (what "exact" means in React Native, where fonts and shadows render slightly differently per platform):

| Property | Requirement |
|---|---|
| Colors | Exact hex/rgba from the design. No approximations. |
| Font family, weight, size, line height, letter spacing | Exact. |
| Width, height, padding, margin, gap, border width | Exact dp values from the design, or within 1dp where a flex layout makes exactness impossible (state why). |
| Border radius, icon size, avatar size | Exact. |
| Element order, alignment, hierarchy, copy text | Exact. |
| Shadows / elevation | Visually matched on both platforms (iOS shadow and Android elevation will not be identical). |
| Font anti-aliasing, sub-pixel text rendering | Platform differences accepted. |

Anything outside this table that differs is a defect, not a "close enough".

---

## 1. Source of truth

```
design/                  # repo root: HTML exports from Claude Design, one per page (e.g. Login.dc.html, Main.dc.html). READ-ONLY, never edit.
docs/design/
├── rendered/            # PNG renders of each design HTML at the frame width (generated, see §1.1)
├── implemented/         # screenshots of the finished React Native screens
├── TOKENS.md            # extracted design tokens
└── NOTES.md             # owner notes: intended behavior, interactions, anything not visible in the designs
```

Rules:
- The HTML files in `design/` are the **source of exact values** (colors, font sizes, spacing, radii, shadows, copy, icon usage). The rendered PNGs are the **visual reference** for comparison. Never copy the HTML/CSS structure into React Native: it does not translate directly.
- The `.dc.html` format is not assumed to be standard. Inspect a file first and report how it is structured (inline styles, a stylesheet, embedded scripts, multiple states per file) before extracting anything.
- If a screen has no reference, or a reference is ambiguous (hidden states, interactions, responsive behavior, unclear asset), **stop and ask the owner**. Do not invent design.
- If the design conflicts with `CLAUDE.md` (e.g. a color or font differs from the brand tokens), the design wins visually, but flag the conflict and update the tokens through the theme, not locally.

### 1.1 Render the designs to images

Before token extraction, render every HTML file in `design/` to a PNG in `docs/design/rendered/` using headless Chromium (e.g. Playwright, as a dev-only script under `scripts/`; do not ship it in the app). Render at the design's frame width (ask the owner if unknown; likely a phone width such as 360 or 390) with a device scale factor of 2 or 3. Name each PNG after its source file. Note any page that renders blank, depends on external resources, or shows multiple states, and report it. Note: scripts inside the HTML may need to run for the page to render fully, so wait for load/network idle.

---

## 2. Order of work (do not skip ahead)

0. **Render designs** to PNG (§1.1), then inventory all pages and map each to a route.
1. **Token extraction** (one task, owner reviews before continuing).
2. **Asset inventory** (icons, images, fonts, illustrations).
3. **Component inventory and shared components.**
4. **Screens**, one at a time, each through the verification loop in §5.

### 2.1 Token extraction

From the design HTML/CSS (cross-checked against the rendered PNGs), extract into `src/theme/`:

- **Colors:** every distinct color with a semantic name (primary, surface, text, border, danger, success, etc.). Avoid raw hex outside the theme.
- **Typography:** font family, weights, and a scale (size, line height, letter spacing) with named styles (e.g. `heading1`, `body`, `caption`, `button`).
- **Spacing:** one scale (e.g. 4/8/12/16/24/32) that the design actually uses.
- **Radii, borders, shadows/elevation, opacity values.**
- **Layout:** screen horizontal padding, safe-area handling, standard component heights (inputs, buttons, app bar, tab bar), minimum touch target.

Output: theme files plus `docs/design/TOKENS.md` listing each token and where it was observed. Mark anything uncertain as `UNCONFIRMED` and ask.

Measuring: design images may be scaled. Ask the owner for the design's frame width (e.g. 360 or 390 dp) if it is not obvious, and compute sizes against it. Do not guess scale factors.

### 2.2 Assets

- Icons: identify the icon set/style used; prefer one icon library that matches. If icons are custom, request SVG exports and use `react-native-svg`. No emojis as icons.
- Images/illustrations: request exports at 1x/2x/3x or as SVG. Do not screenshot-crop them from the references.
- Fonts: identify and load the exact fonts via Expo font loading. If a font is unavailable, ask before substituting.

### 2.3 Components

List repeated UI patterns across all references first (buttons, text inputs, search bar, donor card, request card, blood-group badge, availability toggle/chip, app bar, tab bar, bottom sheet, dialog, empty/error/loading states). Build each in `src/components/` with:

- props typed in TypeScript, variants as props (not copy-pasted styles)
- styles only from theme tokens
- all states: default, pressed, disabled, focused, error, loading where applicable
- accessibility: label, role, minimum 44dp touch target

A screen may only create a one-off component if the pattern appears once in the whole design.

---

## 3. React Native translation rules

- Use `StyleSheet` with theme tokens. No inline magic numbers or raw hex values in screens.
- Layout with flexbox. No CSS grid, no web units (`px`, `rem`, `vh`), no CSS-only features. Translate, do not transliterate.
- Respect safe areas (`react-native-safe-area-context`) and keyboard avoidance on forms.
- Shadows: iOS uses `shadow*` props, Android uses `elevation`. Tune both to look close to the design; small platform differences are acceptable.
- Text: set explicit `lineHeight`; do not rely on default font metrics. Allow reasonable font scaling and avoid fixed heights that clip text.
- Lists use `FlatList`/`FlashList` with stable keys, never mapped inside a `ScrollView` for long data.
- Images: set explicit sizes/aspect ratios to avoid layout shift; use `expo-image` if needed.
- Prefer content-driven sizing with sensible min/max over fixed pixel widths so different screen sizes work.
- Match visually, not structurally: the component tree does not need to mirror the design's layer structure.

---

## 4. States and variants (required per screen)

Every screen must implement, using the same visual language even if no reference exists:

- loading (skeleton or indicator), empty, error with retry, offline/stale indicator where data is cached
- form validation and server error display
- long text (no clipping, overflow, or broken line heights). Bengali/i18n is deferred and not required yet
- small phone width (about 320-360dp) and large phone width (about 412dp+)

If a state has no design reference, implement it with existing shared components and **list it in the completion report** so the owner can review.

---

## 5. Per-screen verification loop (mandatory)

For each screen, in order:

1. Read the reference image(s) for the screen and note the layout structure, spacing, type styles, colors, and icons used.
2. Implement using tokens and shared components only.
3. Run the app (development build or emulator) and capture a screenshot at the design's frame width.
4. **Compare against the reference** and write down a concrete mismatch list, e.g. "title is 2dp too high", "card radius 12 vs 16", "icon 20 vs 24", "gap between sections 20 vs 24". "Looks the same" is not an acceptable result.
5. Fix every listed mismatch, re-capture, and repeat until the remaining differences fall only under the accepted platform differences in the fidelity table. Check at least: colors, font size/weight/line height, every spacing value, radii, icon sizes, alignment, and copy.
6. Check states from §4 and one extra device size.
7. Save the final screenshot to `docs/design/implemented/<screen>.png`.
8. Update `docs/IMPLEMENTATION_STATUS.md` and report.

If emulator screenshots cannot be captured in the current environment, say so and ask the owner to supply screenshots for comparison. Do not claim visual fidelity without comparing.

### Screen completion report (adds to the standard report in `CLAUDE.md`)

```
SCREEN: [route and name]
REFERENCE: [files compared]
MISMATCHES FOUND AND FIXED: [list]
REMAINING DIFFERENCES: [list, with reason]
STATES IMPLEMENTED: loading / empty / error / offline / validation / small width
UNDESIGNED STATES (needs owner review): [list]
NEW TOKENS OR COMPONENTS ADDED: [list]
```

---

## 6. Do / Don't

Do:
- Reuse tokens and components; extend the theme when the design introduces something new.
- Keep screens thin: layout and composition only. Data and logic stay in feature hooks and repositories.
- Ask when anything in the design is unclear.

Don't:
- Hard-code colors, font sizes, spacing, or radii in screens.
- Copy HTML/CSS structure or class names into React Native.
- Add a UI library or animation library to chase a detail without asking.
- Redesign, "improve", or reinterpret a screen. Fidelity comes first; suggestions go in the report.
- Change business logic or API behavior while doing UI work.
- Mark a screen done without the verification loop.



