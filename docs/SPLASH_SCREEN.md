# Splash Screen Configuration

The Sondhan mobile app includes a splash screen that displays while the app is loading.

## Current Configuration

The splash screen is configured in `app.json`:

```json
"splash": {
  "image": "./assets/splash-icon.png",
  "resizeMode": "contain",
  "backgroundColor": "#FFFFFF"
}
```

## Design Specifications

Based on the Welcome screen design (Welcome.dc.html), the splash screen should feature:

### Visual Elements

**Background:**
- Color: `#FFFFFF` (white)
- Clean, minimal design

**Logo:**
- Centered Sondhan blood drop logo with heart icon
- Primary color: `#D62839` (red)
- Size: 96px × 96px (recommended for splash icon)
- Shadow: `0 10px 30px rgba(214, 40, 57, 0.2)`

**Optional Decorative Elements:**
- Subtle circular rings in background
  - Outer ring: 300px diameter, dashed border `1.5px` in `#F3B5BC`
  - Inner circle: 190px diameter, solid fill `#FDECEE`

### Asset Requirements

**Primary Splash Image:**
- File: `./assets/splash-icon.png` (currently used)
- Recommended size: 1242 × 2436 px (iOS) or 1080 × 1920 px (Android)
- Format: PNG with transparency
- Should contain only the logo/icon centered

**Alternative Full Splash (Optional):**
- Create `./assets/splash.png` for full-screen splash
- Include logo, tagline, and decorative elements
- Size: 1242 × 2436 px for iOS, 1080 × 1920 px for Android

## Expo Splash Screen Plugin

The app uses `expo-splash-screen` plugin which is already configured in `app.json`:

```json
"plugins": [
  "expo-router",
  "expo-font",
  "expo-splash-screen"
]
```

## Testing

To preview the splash screen:

```bash
# iOS
npx expo start --ios

# Android
npx expo start --android
```

The splash screen will show briefly when the app first launches while assets and fonts are loading.

## Customization Options

You can customize the splash screen behavior in `app.json`:

### Resize Mode
- `contain` - Logo maintains aspect ratio, centered (current)
- `cover` - Logo fills entire screen
- `native` - Use native splash (platform-specific)

### Background Color
Current: `#FFFFFF` (white)

Could use:
- `#F8FAFC` - Light gray background (matches app background)
- `#D62839` - Primary red (bold option)

### Duration
Splash screen automatically hides when app is ready. To manually control:

```typescript
// In _layout.tsx or index.tsx
import * as SplashScreen from 'expo-splash-screen';

// Prevent auto-hiding
SplashScreen.preventAutoHideAsync();

// Hide when ready
await SplashScreen.hideAsync();
```

## Brand Consistency

The splash screen should align with the Sondhan brand identity:

**Logo:** Blood drop with search magnifier/heart
**Colors:** Primary red (`#D62839`), white background
**Tagline:** "Find blood. Save lives." (optional for splash)
**Typography:** Manrope (if text included)

## Related Files

- **Configuration:** `/app.json`
- **Assets:** `/assets/splash-icon.png`, `/assets/icon.png`
- **Design Reference:** `/docs/design/Welcome.dc.html`
- **Design System:** `/docs/DESIGN_SYSTEM.md`

## Notes

- The splash screen is separate from the Welcome/Onboarding screens
- Splash shows during app initialization (< 2 seconds typically)
- Welcome screens show after splash, before login (first-time users only)
- Keep splash screen simple and fast-loading
- Avoid text that requires localization on splash screen
