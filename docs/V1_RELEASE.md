# Sondhan Mobile App - V1 Release Documentation

## Overview

Sondhan is a blood donor finder mobile application built with React Native (Expo 58) targeting Bangladesh. This document outlines the current state of v1 development, completed integrations, and the roadmap for remaining work.

**Tech Stack:**
- React Native with Expo 58
- TypeScript
- TanStack Query (React Query) for server state
- Zustand for client state (session management)
- Zod for API response validation
- expo-location for GPS
- expo-secure-store for token storage

---

## Completed Integrations (API-Wired Features)

### 1. Authentication System ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| Login | `POST /api/auth/login` | Complete |
| Registration | `POST /api/auth/register` | Complete |
| OTP Verification | `POST /api/auth/verify-otp` | Complete |
| OTP Resend | `POST /api/auth/resend-otp` | Complete |
| Token Refresh | `POST /api/auth/refresh` | Complete |
| Logout | `POST /api/auth/logout` | Complete |

**Screens:** Login, Register, OTP Verification

**Features:**
- Phone number input with country code selector (BD default)
- Date of birth picker with 18+ validation
- Gender selection modal
- District/City cascading dropdowns (64 districts, all upazilas)
- GPS location detection for auto-fill
- Password visibility toggle
- Form validation with error messages
- Secure token storage

---

### 2. Home Dashboard ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| Nearby Donors | `POST /api/search/donors/nearby` | Complete |
| Blood Group Stats | `POST /api/search/donors/nearby` (per group) | Complete |
| Active Requests | `GET /api/blood-request?scope=OPEN` | Complete |
| User Profile | `GET /api/user/me` | Complete |
| Unread Notifications | `GET /api/notifications/unread-count` | Complete |

**Screen:** Home (`/(app)/(home)/index.tsx`)

**Features:**
- Personalized greeting with user name
- Location display from profile
- Availability status card (linked to settings)
- "Need blood urgently?" CTA card
- Quick action grid (Find donors, Request blood, My requests, History)
- Blood group statistics with low inventory indicators
- Nearby available donors list (3 items)
- Active requests near user (3 items)
- Impact metrics (donations, verified, patients helped)
- Pull-to-refresh
- FAB for quick request creation

---

### 3. Donor Search ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| Search Nearby | `POST /api/search/donors/nearby` | Complete |
| Donor Detail | `GET /api/donors/:id` | Complete |

**Screens:** Find Donors, Search Results, Donor Detail

**Features:**
- Blood group filter chips
- Units selector
- Location selection (current/manual entry)
- Search radius slider (5-50 km)
- Advanced filters (availability, eligibility, verification)
- Expansion walk algorithm for progressive search
- Privacy-safe results (no exact coordinates)
- Donor cards with verification badges
- Contact/invite actions

---

### 4. Blood Requests ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| List Requests | `GET /api/blood-request` | Complete |
| Get Request | `GET /api/blood-request/:id` | Complete |
| Create Request | `POST /api/blood-request/create` | Complete |
| Cancel Request | `POST /api/blood-request/:id/cancel` | Complete |
| Accept Request | `POST /api/blood-request/:id/accept` | Complete |

**Screens:** Create Request, Review, Success, My Requests, Request Detail

**Features:**
- Multi-step request creation flow
- Blood group selection
- Quantity specification (1-10 units)
- Urgency levels (Routine, Urgent, Critical)
- Location from GPS or profile
- District/City from device location
- Optional message/notes
- Confirmation modal before submission
- Request tracking with status updates
- Cancel/accept actions
- Tabs for Active/Past requests

---

### 5. Activity Feed ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| Donor Activity | `GET /api/blood-request?scope=ACCEPTED` | Complete |
| Requester Activity | `GET /api/blood-request?scope=MINE` | Complete |
| Open Requests | `GET /api/blood-request?scope=OPEN` | Complete |

**Screen:** Activity (`/(app)/(activity)/index.tsx`)

**Features:**
- Role toggle (As donor / As requester)
- Filter pills (All, Pending, Accepted, Verification, Completed, Closed)
- Activity cards with status badges
- Color-coded status indicators
- Relative time display
- Pull-to-refresh
- Empty state handling
- Navigation to relevant detail screens

---

### 6. Chat & Messaging ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| List Conversations | `GET /api/chat` | Complete |
| Open Chat | `POST /api/chat/requests/:requestId` | Complete |
| Get Messages | `GET /api/chat/:chatId/messages` | Complete |
| Send Message | `POST /api/chat/:chatId/messages` | Complete |
| Mark Read | `POST /api/chat/:chatId/read` | Complete |

**Screens:** Chat List, Chat Detail

**Features:**
- Conversation list with last message preview
- Unread message badges
- Real-time message polling (5-second intervals)
- Message bubbles (sent/received styling)
- Timestamp display
- Text input with send button
- Auto-scroll to latest message
- Request context in chat header

---

### 7. Notifications ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| List Notifications | `GET /api/notifications` | Complete |
| Unread Count | `GET /api/notifications/unread-count` | Complete |
| Mark Read | `POST /api/notifications/:id/read` | Complete |
| Mark All Read | `POST /api/notifications/read-all` | Complete |

**Screen:** Notifications (`/(app)/(activity)/notifications.tsx`)

**Features:**
- Paginated notification feed (keyset pagination)
- Multiple notification types supported
- Read/unread visual distinction
- Mark single notification as read
- Mark all as read action
- Real-time polling (30-second intervals)
- Badge count in header

---

### 8. Donations Workflow ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| Mark Complete | `POST /api/donations/:requestId/complete` | Complete |
| Approve Donation | `POST /api/donations/:requestId/approve` | Complete |
| Dispute Donation | `POST /api/donations/:requestId/dispute` | Complete |
| Donation History | `GET /api/donations/my` | Complete |
| Donor Stats | `GET /api/donations/stats/:donorId` | Complete |

**Screens:** Mark Complete, Confirm Donation, Dispute, Donation History

**Features:**
- Donation completion by donor
- Requester approval with optional rating
- Dispute filing with reason selection
- Evidence text support
- Donation history list
- Statistics display

---

### 9. Profile Management ✅
| Feature | Endpoint | Status |
|---------|----------|--------|
| Get Profile | `GET /api/user/me` | Complete |
| Update Profile | `PUT /api/user/me` | Complete |
| Update Location | `POST /api/user/location` | Complete |
| Privacy Settings | `GET/PUT /api/user/me/privacy` | Complete |

**Screens:** Profile, Edit Profile, Availability, Privacy

**Features:**
- Profile display (name, blood group, verification status)
- Edit personal information
- Blood group selection grid
- Location update from GPS
- Availability toggle with immediate API update
- Last donation tracking with eligibility progress
- Privacy toggles (phone, email, location visibility)
- Search preferences
- Logout functionality

---

## Partially Complete Features

### 1. Invitations System (70%)
**Available API Endpoints:**
- `GET /api/v1/invitations/incoming`
- `GET /api/v1/invitations/:id`
- `POST /api/v1/invitations/:id/accept`
- `POST /api/v1/invitations/:id/decline`
- `POST /api/v1/invitations/:id/question`
- `POST /api/v1/questions/:id/reply`
- `POST /api/v1/requests/:requestId/invitations`
- `DELETE /api/v1/requests/:requestId/invitations/:donorId`

**Completed:**
- Incoming request screen with accept/decline
- Basic invitation display

**Missing:**
- Ask question before accepting UI
- Requester answer question flow
- Send invitations to specific donors UI
- Withdraw invitation UI

### 2. Scheduling (30%)
**Available API Endpoints:**
- `POST /api/v1/requests/:requestId/schedule`
- `POST /api/v1/requests/:requestId/renotify`

**Completed:**
- API layer ready

**Missing:**
- Schedule donation time picker UI
- Renotify donors button

### 3. Settings Screens (60%)
**Completed:**
- Privacy settings (full API)
- Availability settings (full API)

**Missing:**
- Security settings (password change)
- Help & support content
- Community page content

---

## Development Roadmap

### Phase 1: Core Completion (Current)
- [x] Authentication flow
- [x] Home dashboard with real data
- [x] Donor search with filters
- [x] Request creation flow
- [x] Activity feed
- [x] Chat messaging
- [x] Notifications
- [x] Donation workflow
- [x] Profile management
- [x] Registration form improvements (DOB, gender, district/city pickers)
- [x] Phone number input with country code

### Phase 2: Invitation Flow Enhancement ✅
- [x] Ask question before accepting invitation (incoming-request.tsx)
- [x] Requester answer questions UI (donor-response.tsx)
- [x] Send invitations to specific donors from search results (search-results.tsx)
- [x] Invitation management on request detail ([id].tsx)
- [x] Withdraw invitation functionality (donor-response.tsx, invitations API)

### Phase 3: Scheduling & Coordination ✅
- [x] Schedule donation date/time picker (schedule-donation.tsx)
- [x] Date/time pickers in mark-complete.tsx
- [x] Location confirmation in incoming-request.tsx
- [x] Renotify donors action (request detail screen)
- [x] Schedule button on request detail for accepted donors
- [ ] Calendar integration (native calendar add - future enhancement)
- [ ] Reminder notifications (push notification - future enhancement)

### Phase 4: Polish & Settings
- [ ] Security settings (password change, 2FA)
- [ ] Help & FAQ content
- [ ] Community guidelines page
- [ ] Terms of service / Privacy policy display
- [ ] App version info
- [ ] Feedback/bug report form

### Phase 5: Advanced Features
- [ ] Evidence/document upload for disputes
- [ ] Photo upload for profile
- [ ] Badge/achievement display
- [ ] Rating display on donor profiles
- [ ] Search result pagination (infinite scroll)
- [ ] Push notification setup (FCM/APNs)
- [ ] Deep linking support
- [ ] Offline mode improvements

---

## Scope for Improvements

### Performance
- [ ] Implement infinite scroll for search results using `searchAfter`
- [ ] Add skeleton loading states
- [ ] Optimize image loading with caching
- [ ] Reduce polling frequency when app is backgrounded
- [ ] Implement WebSocket for real-time chat (replace polling)

### UX Enhancements
- [ ] Add haptic feedback on actions
- [ ] Swipe gestures for activity items
- [ ] Pull-to-refresh on all list screens
- [ ] Better empty states with illustrations
- [ ] Onboarding tutorial for first-time users
- [ ] Accessibility improvements (screen reader support)

### Data & Analytics
- [ ] Analytics event tracking
- [ ] Crash reporting integration
- [ ] Performance monitoring
- [ ] User behavior tracking

### Localization
- [ ] Bengali language support
- [ ] RTL layout support (if needed)
- [ ] Date/time localization

### Security
- [ ] Biometric authentication option
- [ ] Session timeout handling
- [ ] Certificate pinning
- [ ] Sensitive data encryption

---

## API Endpoints Summary

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with phone/email + password |
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/verify-otp` | Verify OTP code |
| POST | `/api/auth/resend-otp` | Resend OTP |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout and revoke token |

### User
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/me` | Get current user profile |
| PUT | `/api/user/me` | Update profile |
| POST | `/api/user/location` | Update GPS coordinates |
| GET | `/api/user/me/privacy` | Get privacy settings |
| PUT | `/api/user/me/privacy` | Update privacy settings |

### Blood Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/blood-request` | List requests (scope: OPEN/MINE/ACCEPTED) |
| GET | `/api/blood-request/:id` | Get request detail |
| POST | `/api/blood-request/create` | Create new request |
| POST | `/api/blood-request/:id/cancel` | Cancel request |
| POST | `/api/blood-request/:id/accept` | Accept request as donor |

### Donors
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/search/donors/nearby` | Search nearby donors (public) |
| GET | `/api/donors/:id` | Get donor detail |

### Donations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/donations/:requestId/complete` | Mark donation complete |
| POST | `/api/donations/:requestId/approve` | Approve donation |
| POST | `/api/donations/:requestId/dispute` | Dispute donation |
| GET | `/api/donations/my` | Get donation history |
| GET | `/api/donations/stats/:donorId` | Get donor statistics |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/chat` | List conversations |
| POST | `/api/chat/requests/:requestId` | Open/create chat |
| GET | `/api/chat/:chatId/messages` | Get messages |
| POST | `/api/chat/:chatId/messages` | Send message |
| POST | `/api/chat/:chatId/read` | Mark messages read |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | List notifications |
| GET | `/api/notifications/unread-count` | Get unread count |
| POST | `/api/notifications/:id/read` | Mark as read |
| POST | `/api/notifications/read-all` | Mark all as read |

### Invitations (v1)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/invitations/incoming` | Get incoming invitations |
| GET | `/api/v1/invitations/:id` | Get invitation detail |
| POST | `/api/v1/invitations/:id/accept` | Accept invitation |
| POST | `/api/v1/invitations/:id/decline` | Decline invitation |
| POST | `/api/v1/invitations/:id/question` | Ask question |
| POST | `/api/v1/questions/:id/reply` | Reply to question |
| GET | `/api/v1/requests/:requestId/invitations` | Get invitations for request |
| POST | `/api/v1/requests/:requestId/invitations` | Send invitations |
| DELETE | `/api/v1/requests/:requestId/invitations/:donorId` | Withdraw invitation |
| POST | `/api/v1/requests/:requestId/schedule` | Schedule donation |
| POST | `/api/v1/requests/:requestId/renotify` | Renotify donors |
| GET | `/api/v1/requests/nearby` | Get nearby requests |

---

## File Structure

```
app/
├── (app)/
│   ├── (activity)/          # Activity screens
│   │   ├── chat/            # Chat screens
│   │   ├── index.tsx        # Activity feed
│   │   ├── notifications.tsx
│   │   ├── incoming-request.tsx
│   │   ├── mark-complete.tsx
│   │   ├── confirm-donation.tsx
│   │   ├── dispute.tsx
│   │   └── donation-history.tsx
│   ├── (donors)/            # Donor screens
│   │   ├── index.tsx        # Find donors
│   │   ├── [id].tsx         # Donor detail
│   │   └── search-results.tsx
│   ├── (home)/              # Home screens
│   │   ├── index.tsx        # Home dashboard
│   │   └── dashboard.tsx
│   ├── (profile)/           # Profile screens
│   │   ├── index.tsx        # Profile
│   │   ├── edit.tsx
│   │   ├── availability.tsx
│   │   ├── privacy.tsx
│   │   ├── security.tsx
│   │   ├── help.tsx
│   │   └── community.tsx
│   ├── (requests)/          # Request screens
│   │   ├── index.tsx        # My requests
│   │   ├── [id].tsx         # Request detail
│   │   ├── create.tsx
│   │   ├── review.tsx
│   │   └── success.tsx
│   └── _layout.tsx          # App layout with tabs
├── (auth)/                  # Auth screens
│   ├── login.tsx
│   ├── register.tsx
│   ├── verify-otp.tsx
│   ├── welcome.tsx
│   ├── donor-setup.tsx
│   └── location-permission.tsx
└── index.tsx                # Entry point

src/
├── api/                     # API layer
│   ├── auth-api.ts
│   ├── user-api.ts
│   ├── requests-api.ts
│   ├── donors-api.ts
│   ├── chat-api.ts
│   ├── notifications-api.ts
│   ├── donations-api.ts
│   ├── invitations-api.ts
│   ├── client.ts            # Authenticated client
│   ├── public-client.ts     # Public client
│   └── schemas.ts           # Zod schemas
├── components/              # Shared components
│   └── ui/
│       ├── AppText.tsx
│       ├── PhoneNumberInput.tsx
│       └── ...
├── data/                    # Static data
│   └── bangladesh-locations.ts  # Districts/cities
├── features/                # Feature hooks
│   ├── activity/
│   ├── auth/
│   ├── chat/
│   ├── donations/
│   ├── donors/
│   ├── home/
│   ├── notifications/
│   ├── profile/
│   └── requests/
├── hooks/                   # Shared hooks
│   └── use-location.ts
├── stores/                  # State stores
│   └── session-store.ts
├── theme/                   # Theme config
│   └── index.ts
└── types/                   # Type definitions
    └── domain.ts
```

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 0.1.0 | - | Initial screens and navigation |
| 0.2.0 | - | Auth flow implementation |
| 0.3.0 | - | Home, donors, requests screens |
| 0.4.0 | - | Chat and notifications |
| 0.5.0 | - | Donations workflow |
| 0.6.0 | - | Profile management |
| 0.7.0 | - | Activity feed with real API |
| 0.8.0 | - | Registration form improvements |
| 1.0.0 | TBD | V1 Release |

---

## Known Issues

1. **Search pagination** - Infinite scroll not implemented, only first page shown
2. **Chat polling** - Uses polling instead of WebSocket (battery impact)
3. **Offline support** - Limited, requires network for most operations
4. **Image upload** - Not implemented for profile or evidence
5. **Push notifications** - Not configured (uses in-app polling)

---

## Testing Checklist

### Authentication
- [ ] Login with phone number
- [ ] Login with email
- [ ] Registration flow
- [ ] OTP verification
- [ ] Session persistence
- [ ] Logout

### Core Features
- [ ] Home screen loads data
- [ ] Donor search works
- [ ] Create blood request
- [ ] Accept/decline requests
- [ ] Chat messaging
- [ ] Notifications display
- [ ] Mark donation complete
- [ ] Approve donation
- [ ] Edit profile
- [ ] Toggle availability

### Edge Cases
- [ ] No network handling
- [ ] Empty state displays
- [ ] Error messages
- [ ] Token refresh
- [ ] Session expiry

---

*Last updated: December 2024*
