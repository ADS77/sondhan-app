# Sondhan Mobile App

> A mobile application for blood donation coordination, connecting donors with those in need.

## Overview

Sondhan is a React Native mobile application built with Expo that facilitates blood donation coordination. The app helps users find blood donors, create donation requests, and manage their donation activities efficiently.

## Features

### Core Functionality
- **Donor Search** - Find blood donors by blood group, location, and availability
- **Blood Requests** - Create and manage blood donation requests
- **Real-time Notifications** - Get notified about urgent requests and responses
- **Chat Messaging** - Coordinate with donors and requesters
- **Activity Dashboard** - Track donation impact and community contributions
- **User Profiles** - Manage availability, donation history, and personal information

### Key Highlights
- 🌍 **Bilingual Support** - Available in English and Bengali
- 🔔 **Real-time Updates** - Polling-based notifications and chat
- 📱 **Bottom Tab Navigation** - Easy access to all features
- 🎨 **Modern UI** - Clean design with Manrope and Inter fonts
- 🔒 **Secure Authentication** - OTP-based verification
- 📊 **Impact Tracking** - Visualize donations and lives saved

## Tech Stack

- **Framework**: React Native with Expo SDK
- **Language**: TypeScript
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand
- **Data Fetching**: React Query (TanStack Query)
- **Forms**: React Hook Form + Zod validation
- **Styling**: React Native StyleSheet with theme tokens
- **i18n**: expo-localization + i18n-js
- **Testing**: Jest

## Project Structure

```
mobile-app/
├── app/                      # Expo Router screens
│   ├── (auth)/              # Authentication screens
│   ├── (app)/               # Main app screens (tabs)
│   │   ├── (home)/          # Home dashboard
│   │   ├── (donors)/        # Donor search
│   │   ├── (requests)/      # Blood requests
│   │   ├── (activity)/      # Activity, notifications, chat
│   │   └── (profile)/       # User profile
│   └── _layout.tsx          # Root layout
├── src/
│   ├── api/                 # API client and endpoints
│   ├── components/ui/       # Reusable UI components
│   ├── features/            # Feature-specific logic
│   ├── i18n/                # Internationalization
│   ├── lib/                 # Utilities and helpers
│   ├── providers/           # React context providers
│   ├── stores/              # Zustand stores
│   ├── theme/               # Design tokens (colors, typography, spacing)
│   └── types/               # TypeScript types
└── assets/                  # Images and icons
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (macOS) or Android Studio (for Android development)

### Installation

1. Clone the repository:
```bash
git clone git@github.com:ADS77/sondhan-app.git
cd mobile-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the development server:
```bash
npm start
```

5. Run on a device:
   - **iOS**: Press `i` or run `npm run ios`
   - **Android**: Press `a` or run `npm run android`
   - **Web**: Press `w` or run `npm run web`

## Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS simulator/device
- `npm run web` - Run in web browser
- `npm test` - Run tests with Jest
- `npm run lint` - Lint code with ESLint
- `npm run typecheck` - Type-check with TypeScript

## Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
EXPO_PUBLIC_API_URL=https://api.sondhan.example.com
EXPO_PUBLIC_USE_MOCK_API=false
```

### Mock Data

For development without a backend, set `EXPO_PUBLIC_USE_MOCK_API=true`. Mock data is available for:
- Blood requests (`src/api/mock-data/requests.json`)
- Notifications (`src/api/mock-data/notifications.json`)
- Chat conversations and messages (`src/api/mock-data/conversations.json`, `messages.json`)

## Architecture

### Design Patterns

- **Feature-based organization** - Each feature has its own directory with components, hooks, and logic
- **Theme tokens** - Centralized design system with no hardcoded values
- **Type-safe API layer** - Zod schemas for runtime validation
- **Optimistic updates** - Immediate UI feedback with background sync
- **Network-aware** - Automatic retry and offline handling

### Key Conventions

- Use theme tokens for all styling (`colors.primary`, `spacing.base`, etc.)
- Export components from feature index files
- Keep screens thin - business logic in custom hooks
- Colocate tests with source files

## Development Guidelines

### Adding a New Screen

1. Create the screen file in the appropriate `app/` directory
2. Use Expo Router's file-based routing
3. Use `ScreenContainer` as the root component
4. Apply theme tokens for styling

### Creating API Endpoints

1. Define Zod schemas in `src/api/schemas.ts`
2. Add API function in `src/api/[feature]-api.ts`
3. Create React Query hook in `src/features/[feature]/use-[feature].ts`
4. Add mock data if needed

### Theme Customization

Edit theme files in `src/theme/`:
- `colors.ts` - Color palette
- `typography.ts` - Font families and sizes
- `spacing.ts` - Layout spacing scale
- `radii.ts` - Border radius values

## Internationalization

Add translations in `src/i18n/locales/`:
- `en.json` - English translations
- `bn.json` - Bengali translations

Usage:
```typescript
import { t } from '@/i18n';
<AppText>{t('home.welcome', { name: userName })}</AppText>
```

## Testing

Run tests:
```bash
npm test
```

Test files follow the convention: `__tests__/[filename].test.ts`

## Building for Production

### Android

```bash
eas build --platform android --profile production
```

### iOS

```bash
eas build --platform ios --profile production
```

See `eas.json` for build profiles configuration.

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make changes and commit with clear messages
3. Run tests and linting: `npm test && npm run lint`
4. Push and create a pull request

## License

[License information to be added]

## Support

For questions or issues, please contact the development team or open an issue on GitHub.

---

**Built with ❤️ for the blood donation community**
