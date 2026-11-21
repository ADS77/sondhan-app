# Sondhan Mobile — Design System & Visual Guidelines

## 1. Design Direction

Sondhan should feel like a modern, trustworthy, community-driven healthcare platform.

The UI should be:
- Clean, modern, minimal, and approachable.
- Trustworthy and professional without looking like a hospital management system.
- Human-centered, with clear visual hierarchy.
- Easy to use in stressful situations where users may need blood urgently.
- Consistent across Android and iOS.
- Optimized for accessibility, readability, and one-handed mobile interaction.

Avoid:
- Excessive gradients.
- Heavy shadows.
- Overly rounded cartoon-style components.
- Excessive animations.
- Crowded layouts.
- Using red everywhere.
- Random colors or inconsistent component styling.
- Different design styles on different screens.

The design should prioritize clarity and fast access to important actions, especially donor search, blood availability, and donation requests.

---

## 2. Color Palette

Use the following design tokens as the single source of truth. Do not introduce arbitrary colors throughout the application.

### Primary Colors

| Token | Hex | Usage |
|---|---|---|
| Primary | `#C62828` | Primary buttons, key actions, active states |
| Primary Dark | `#8E1717` | Pressed states, emphasis |
| Primary Light | `#FDECEC` | Soft backgrounds, selected states |
| Primary Surface | `#FFF5F5` | Light red contextual surfaces |

### Neutral Colors

| Token | Hex | Usage |
|---|---|---|
| Background | `#F7F8FA` | Screen background |
| Surface | `#FFFFFF` | Cards, sheets, modal backgrounds |
| Text Primary | `#20242B` | Headings and primary content |
| Text Secondary | `#697386` | Descriptions, secondary information |
| Text Disabled | `#A0A7B4` | Disabled text and controls |
| Border | `#E5E7EB` | Dividers, borders, outlines |
| Border Strong | `#D1D5DB` | Input borders, stronger separation |

### Semantic Colors

| Token | Hex | Usage |
|---|---|---|
| Success | `#25865A` | Available, success, completed |
| Success Light | `#E8F5EE` | Success backgrounds |
| Warning | `#D97706` | Pending states, caution |
| Warning Light | `#FFF7E6` | Warning backgrounds |
| Error | `#DC2626` | Errors, failed actions |
| Error Light | `#FEECEC` | Error backgrounds |
| Info | `#2563EB` | Informational states |
| Info Light | `#EAF2FF` | Information backgrounds |

### Color Rules

- Primary red represents important actions, blood-related context, and emphasis.
- Never use primary red as the default color for every icon, heading, card, or text.
- Use neutral backgrounds for most screens.
- Use semantic colors only when their meaning is relevant.
- Status colors must always be accompanied by readable text, not color alone.
- Maintain sufficient contrast for text, buttons, and interactive elements.
- Avoid introducing additional colors unless a specific feature genuinely requires them.

---

## 3. Typography

Use **Inter** as the primary application typeface.

Use the same typography family across Android and iOS.

### Font Weights

| Weight | Usage |
|---|---|
| Regular – 400 | Body text, descriptions |
| Medium – 500 | Labels, secondary emphasis |
| SemiBold – 600 | Card titles, buttons |
| Bold – 700 | Screen titles, major headings |

Do not use unnecessary font weights or mix multiple font families.

### Typography Scale

| Style | Size | Weight | Usage |
|---|---:|---|---|
| Display | 30 px | Bold | Welcome or onboarding headings |
| H1 | 26 px | Bold | Major screen titles |
| H2 | 22 px | SemiBold | Section headings |
| H3 | 18 px | SemiBold | Card titles |
| Body Large | 16 px | Regular | Main content |
| Body | 14 px | Regular | Standard descriptions |
| Body Small | 13 px | Regular | Supporting information |
| Label | 12 px | Medium | Metadata, compact labels |
| Button | 15 px | SemiBold | Button text |

### Typography Rules

- Use sentence case instead of unnecessarily capitalizing every word.
- Avoid excessively small text.
- Use 14–16 px for most content.
- Use 12 px only for secondary metadata.
- Avoid bolding entire paragraphs.
- Use line height between 1.35 and 1.5 times font size for body text.
- Use tabular numbers when displaying phone numbers, counts, statistics, and time-related values where appropriate.
- Text must support dynamic font scaling without breaking layouts.

---

## 4. Spacing System

Use an 8-point spacing system. All margins, padding, gaps, and component spacing should follow these tokens.

| Token | Value | Usage |
|---|---:|---|
| `space-1` | 4 px | Tiny inline spacing |
| `space-2` | 8 px | Compact spacing |
| `space-3` | 12 px | Related elements |
| `space-4` | 16 px | Standard spacing |
| `space-5` | 20 px | Medium section spacing |
| `space-6` | 24 px | Card and section separation |
| `space-8` | 32 px | Large section separation |
| `space-10` | 40 px | Screen-level separation |
| `space-12` | 48 px | Major visual separation |

### Layout Rules

- Default horizontal screen padding: 20 px.
- Standard card padding: 16 px.
- Large card padding: 20 px.
- Standard gap between form fields: 16 px.
- Standard gap between cards: 16 px.
- Section spacing: 24–32 px.
- Avoid arbitrary values such as 13 px, 19 px, or 27 px unless a specific layout requires them.
- Prefer consistent spacing tokens over one-off padding values.

---

## 5. Shape, Borders & Elevation

### Border Radius

| Token | Value | Usage |
|---|---:|---|
| `radius-sm` | 8 px | Small controls, compact elements |
| `radius-md` | 12 px | Inputs, buttons |
| `radius-lg` | 16 px | Cards |
| `radius-xl` | 20 px | Large cards, bottom sheets |
| `radius-full` | 999 px | Pills, avatars, circular controls |

### Borders

- Use subtle neutral borders.
- Default border color: `#E5E7EB`.
- Avoid strong borders on every element.
- Use borders primarily to establish structure and separation.

### Elevation

- Use subtle elevation only when necessary.
- Cards should primarily rely on spacing and surface contrast.
- Avoid stacking multiple shadows.
- Bottom sheets and floating elements may use slightly stronger elevation.

---

## 6. Buttons & Interactive Components

### Primary Button

- Background: Primary `#C62828`
- Text: White
- Radius: 12 px
- Height: 48–52 px
- Font: 15 px SemiBold
- Horizontal padding: 16–24 px

### Secondary Button

- Background: White or neutral surface
- Text: Primary or Text Primary
- Border: Neutral Border
- Same dimensions as primary button.

### Tertiary / Text Button

- No prominent background.
- Used for secondary actions.
- Must have adequate touch area.

### Interaction Rules

- Minimum touch target: 44 × 44 points.
- Provide pressed, disabled, loading, and focus states.
- Prevent repeated submissions while a request is processing.
- Use clear action labels such as "Find donors", "Send request", or "Update availability".
- Avoid ambiguous labels such as "Proceed" or "Submit" when a more descriptive action is possible.

---

## 7. Cards, Inputs & Status Components

### Cards

- Background: White.
- Border: Optional subtle neutral border.
- Radius: 16 px.
- Padding: 16 px.
- Content spacing: 8–16 px.
- Avoid nested cards unless absolutely necessary.

### Input Fields

- Height: Approximately 52 px.
- Radius: 12 px.
- Background: White.
- Border: `#E5E7EB`.
- Label should remain distinguishable from placeholder text.
- Support validation messages below the input.
- Error state should not rely on color alone.

### Status Badges

Use compact badges for statuses such as:

- Available
- Unavailable
- Pending
- Approved
- Rejected
- Completed

Status badges should use semantic background and text colors, with rounded pill styling. They must remain readable and not dominate the screen.

---

## 8. Icons & Illustration Style

- Use one consistent icon library throughout the application.
- Prefer outline icons with simple, recognizable shapes.
- Recommended: Lucide icons or Material Community Icons.
- Default icon size: 20–24 px.
- Use 16 px for inline icons.
- Use 24 px for navigation and major actions.
- Use 32 px or larger only for empty states or feature illustrations.

Avoid:
- Mixing emoji with professional UI icons.
- Using multiple icon styles.
- Using decorative icons without a functional or visual purpose.
- Using icons without labels for actions that may not be universally recognizable.

---

## 9. Logo & Brand Asset Rules

The Sondhan brand identity must remain consistent throughout the application.

### Logo Rules

- Use the existing Sondhan logo if one exists in the project or backend-related assets.
- Do not redesign, recreate, reinterpret, or modify the logo without explicit approval.
- Do not use generated logos or placeholder brand marks in the final application.
- Do not stretch, rotate, crop, recolor, or distort the logo.
- Preserve its aspect ratio.
- Maintain sufficient clear space around it.
- Use the appropriate logo variant for light and dark surfaces if official variants exist.

### Asset Management

All images, logos, illustrations, and other static assets must be stored in a centralized assets directory.

Suggested structure:

```text
assets/
├── branding/
│   ├── sondhan-logo.png
│   ├── sondhan-logo-light.png
│   └── sondhan-icon.png
├── icons/
├── illustrations/
├── images/
└── fonts/
    └── Inter/
```

The agent must verify existing assets before creating new ones.

### Asset Rules

- Do not use random internet images in production.
- Do not use copyrighted assets without appropriate licensing.
- Prefer locally bundled optimized assets.
- Use SVG for scalable icons and logos when supported.
- Use raster images for photographs and complex illustrations.
- Optimize image sizes and formats.
- Provide placeholders for missing donor profile images.
- Profile images must be circular and consistently sized.
- Avoid unnecessary stock imagery.
- Do not commit temporary screenshots, generated mockups, or unused assets.

### Missing Asset Handling

If the official logo or other required branding assets are unavailable:

1. Do not invent a replacement.
2. Use a neutral text-based brand placeholder temporarily.
3. Record the missing asset in `docs/IMPLEMENTATION_STATUS.md`.
4. Continue development using a consistent temporary layout.
5. Request the official asset before final release.

---

## 10. Navigation & Screen Layout

### Screen Layout

- Use consistent screen-level padding.
- Respect Android status bars, iOS safe areas, and navigation areas.
- Avoid content being hidden beneath system UI.
- Use predictable screen layouts.
- Keep important actions accessible without unnecessary scrolling.

### Navigation

- Bottom tab navigation for the primary user experience where appropriate.
- Stack navigation for detail pages and workflows.
- Role-specific navigation for donors and organizations.
- Avoid unnecessarily deep navigation hierarchies.

### Bottom Navigation

- Maximum 5 primary destinations.
- Use consistent icon sizes and label typography.
- Clearly distinguish the active tab.
- Avoid replacing navigation labels with icons alone.

---

## 11. Motion & Animation

Animations should improve feedback and usability, not decorate the application.

Use:
- Short transitions.
- Button feedback.
- Loading indicators.
- Skeleton placeholders for loading content.
- Subtle screen transitions.
- Animated success feedback when appropriate.

Avoid:
- Long animations.
- Repeated decorative animations.
- Distracting motion.
- Animations that delay user interaction.

Respect the operating system's reduced-motion preferences.

---

## 12. Dark Mode

Dark mode is not required for the initial MVP unless the existing application already supports it.

However:

- Color tokens must be centralized.
- Components must not hardcode colors.
- The architecture should allow a future dark theme.
- Do not implement partial dark mode with inconsistent colors.

---

## 13. Design System Implementation

Create a centralized design system.

Suggested structure:

```text
src/
└── theme/
    ├── colors.ts
    ├── spacing.ts
    ├── typography.ts
    ├── radii.ts
    ├── shadows.ts
    ├── components.ts
    └── index.ts
```

All UI components must consume these design tokens.

Example:

```typescript
export const colors = {
  primary: '#C62828',
  primaryDark: '#8E1717',
  primaryLight: '#FDECEC',

  background: '#F7F8FA',
  surface: '#FFFFFF',

  textPrimary: '#20242B',
  textSecondary: '#697386',
  textDisabled: '#A0A7B4',

  border: '#E5E7EB',
  borderStrong: '#D1D5DB',

  success: '#25865A',
  warning: '#D97706',
  error: '#DC2626',
  info: '#2563EB',
};
```

Example spacing:

```typescript
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
};
```

Example radii:

```typescript
export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};
```

These values must be imported and reused. Do not hardcode styling values repeatedly across screens.

---

## 14. Coding Agent Design Requirements

The coding agent must follow these rules:

1. Implement the design system before building feature screens.
2. Inspect existing branding and assets before creating replacements.
3. Centralize colors, typography, spacing, radii, and elevation.
4. Build reusable components such as:
   - `PrimaryButton`
   - `SecondaryButton`
   - `AppText`
   - `AppInput`
   - `AppCard`
   - `StatusBadge`
   - `ScreenContainer`
   - `LoadingState`
   - `EmptyState`
   - `ErrorState`
5. Feature screens must use reusable components instead of duplicating styles.
6. Never introduce new colors or font families without updating the design system and documenting the reason.
7. Ensure visual consistency between donor and organization experiences.
8. Verify screens on both Android and iOS.
9. Accessibility, readable text, touch targets, and responsive layouts are mandatory.
10. Before completing a feature, verify its UI against these design guidelines.

**Definition of Done for UI work:**

- Uses centralized design tokens.
- Has consistent spacing and typography.
- Includes loading, empty, error, and success states where applicable.
- Supports different screen sizes.
- Has accessible touch targets and labels.
- Does not introduce arbitrary colors, typography, or styling patterns.
- Uses official branding assets where available.
