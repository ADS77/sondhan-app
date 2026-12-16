# Sondhan Mobile App - Implementation Roadmap

## Overview
This document outlines the implementation status of main app screens based on the design files in `/docs/design/`.

## Screen Implementation Status

### ✅ Completed (Onboarding Screens)
1. **Splash Screen** (`app/index.tsx`) - 01 Main.dc.html
2. **Welcome** (`app/(auth)/welcome.tsx`) - 02 Welcome.dc.html
3. **Login** (`app/(auth)/login.tsx`) - 03 Login.dc.html
4. **Sign Up** (`app/(auth)/register.tsx`) - 04 SignUp.dc.html
5. **Location Permission** (`app/(auth)/location-permission.tsx`) - 05 LocationPermission.dc.html
6. **Donor Setup** (`app/(auth)/donor-setup.tsx`) - 06 DonorSetup.dc.html

### ✅ Completed (Main App Screens)
7. **Home** (`app/(app)/(home)/index.tsx`) - 07 Home.dc.html
   - Pixel-perfect layout with SVG icons
   - Availability card, urgent CTA, quick actions grid
   - Blood group donor count grid (8 groups)
   - Available donors and requests lists
   - Impact stats, FAB for creating requests

8. **Dashboard** (`app/(app)/(home)/dashboard.tsx`) - 08 Dashboard.dc.html
   - Stats grid (2x3) with colored icons
   - Pending actions cards with links
   - Donations per year bar chart
   - Recent activity timeline with completion indicators
   - Badges section (3-column grid)
   - Community stats card

9. **Find Donors** (`app/(app)/(donors)/index.tsx`) - 09 FindDonors.dc.html
   - Blood group selector chips (8 groups)
   - Units stepper (1-10 range)
   - Location mode toggle (current/manual)
   - Search radius pills (5km, 10km, 25km, 50km, Custom)
   - Advanced filters accordion with toggles
   - Reset and Search buttons

10. **Search Results** (`app/(app)/(donors)/search-results.tsx`) - 11 SearchResults.dc.html
    - List/Map view toggle
    - Filter pills (Nearest, Available now, Verified, More)
    - Donor result cards with all details
    - Map view with donor pins and radius
    - Send request buttons with toast notification

11. **Donor Profile** (`app/(app)/(donors)/[id].tsx`) - 12 DonorProfile.dc.html
    - Large avatar with overlaid blood group badge
    - Verified badge, member info
    - 3-column stats grid (donations, response rate, reply time)
    - Badges section with colored pills
    - Privacy card with skeleton loaders
    - Send request button with success state
    - Report and Block buttons

12. **Create Request** (`app/(app)/(requests)/create.tsx`) - 13 CreateRequest.dc.html
    - Urgency selector (3 pills: Emergency, Within 24h, Scheduled)
    - Blood needed section (group selector + units stepper)
    - Date/time pickers
    - Hospital search with map preview
    - District/City/Area fields (3-column grid)
    - Message textarea with character count
    - Visibility segmented control
    - Contact preference selector
    - Save draft functionality with toast

13. **Request Review** (`app/(app)/(requests)/review.tsx`) - 13b RequestReview.dc.html
    - Summary card with blood group header
    - Hospital, message, and visibility details
    - "What happens next" steps (1-3)
    - Hospital warning note
    - Confirmation modal with notification count
    - Submit button

14. **Request Success** (`app/(app)/(requests)/success.tsx`) - 14 RequestSuccess.dc.html
    - Success icon (green checkmark)
    - Request ID display
    - Request summary card with details
    - Status badge and donor notification count
    - Track request and invite donors buttons

### ❌ Not Implemented (Low Priority)
15. **Search Filters** (Sheet) - 10 SearchFilters.dc.html
    - Bottom sheet modal
    - Toggle switches for filters
    - Date and hospital pickers

### 📱 Supporting Screens (Existing)
- **Notifications** (`app/(app)/(activity)/notifications.tsx`)
- **Chat** (`app/(app)/(activity)/chat/[id].tsx`)
- **Request Details** (`app/(app)/(requests)/[id].tsx`)
- **Profile** (`app/(app)/(profile)/index.tsx`)

## Design Principles

### Colors
- Primary: `#D62839` (blood red)
- Navy: `#172B4D`
- Surface: `#FFFFFF`
- Background: `#F8FAFC`
- Border: `#E5E7EB`
- Success: `#2E9D65`
- Warning: `#F59E0B`

### Typography
- Headings: Manrope (600/700/800 weight)
- Body: Inter (400/500/600 weight)
- Sizes: 12px, 13px, 14px, 15px, 16px, 18px, 19px, 22px, 24px, 26px, 28px, 30px

### Spacing
- Base grid: 4px
- Common: 8px, 12px, 14px, 16px, 20px, 24px, 32px

### Border Radius
- Inputs/Buttons: 14px
- Cards: 16px
- Large cards: 18px
- Pills: 999px (fully rounded)
- Icon containers: 10px, 12px

### Component Patterns
- **Blood Group Badge**: 48px height, Manrope 800, centered
- **Status Badge**: Rounded pill with colored background
- **Avatar**: Circular with initials or image, optional verification badge
- **Card**: White surface with 1px border, subtle shadow
- **Button Primary**: 52px height, #D62839 background
- **Button Secondary**: 52px height, white with border
- **Input**: 52px height, 14px radius, 1.5px border

## Implementation Priority

### ✅ Phase 1 (High Priority) - COMPLETED
1. ✅ Refactor Home screen - Main entry point
2. ✅ Create Find Donors screen - Core functionality
3. ✅ Create Search Results screen - Core functionality
4. ✅ Refactor Donor Profile - Core functionality

### ✅ Phase 2 (Medium Priority) - COMPLETED
5. ✅ Create Dashboard screen - User stats
6. ✅ Create Create Request screen - Core functionality
7. ✅ Create Request Review screen - Request flow
8. ✅ Create Request Success screen - Request flow

### 📋 Phase 3 (Low Priority) - Optional
9. Create Search Filters sheet - Enhancement (can be added later)
10. Additional refinements and polish

## Notes
- All screens should use `react-native-svg` for icons
- Match exact spacing, colors, and typography from design
- Use existing theme tokens from `@/theme`
- Maintain accessibility with proper labels
- Support both mock data and API integration
