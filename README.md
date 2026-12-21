# RentIT

IT equipment rental (with optional buy) application built with React Native (Expo) and Supabase, launching in Blue Area, Islamabad, Pakistan.

## About

RentIT connects people and small organizations with retail IT shops that have equipment sitting unsold. Shops list laptops, desktops, monitors, projectors, networking gear, printers, audio/video equipment, and accessories with daily rental prices and optional buy prices. Renters browse the catalog, submit rental requests, pick up and return in person at the shop, and can convert an active rental into a purchase with part of the rent credited toward the price.

Every transaction happens at the shop: pickup and return in person, ID checked in person, deposit handled at the shop. Trust is built on a security deposit, a fixed pre-agreed damage fee per item, and condition records with photos at pickup and return.

The app runs in two modes:
- **Mock data mode** (`EXPO_PUBLIC_USE_MOCK_DATA=true`): built-in mock data for all features, realistic for Islamabad (PKR amounts, Blue Area shops, real IT specs).
- **Supabase mode** (`EXPO_PUBLIC_USE_MOCK_DATA=false`): real authentication, database, storage, and realtime updates via Supabase.

## Main Features

### Authentication
- Email/password and OAuth sign-in, registration, and email verification via Supabase Auth
- Session restoration on app launch
- Auth state tracked through `AuthProvider` context
- `RequireAuth` guards for actions that need a signed-in user
- Unauthenticated users can browse Discover

### Discovery & Search
- Browse IT equipment listings with images, name, key specs, rent price/day, buy price, condition grade, and shop name
- Search by keyword with filters (category, RAM, storage, GPU, OS, condition grade, price range, availability for dates, available to buy)
- Date-picker modal for selecting rental windows
- Shop filter and area label instead of distance/radius

### Listing Management (Renters)
- View listing detail with IT equipment photos, specs, pricing, availability, and shop info
- Save listings to a wishlist
- Submit a rental request with draft preservation across interruptions
- Track rental lifecycle: Request Sent → Confirmed → Picked Up → Active → Returned → Checked → Complete

### Listing Management (Shop Owners)
- Shop dashboard to manage inventory and track incoming rental requests
- Create new listings (IT item, photos, specs, pricing, availability, deposit)
- Edit existing listings
- Accept or decline rental requests
- Fast status toggle to mark items sold or unavailable after in-store sales

### Rental Lifecycle (At-Shop)
- Full status tracking with `StatusRail` progress indicator
- Pickup and return completed by the shop; renter views and acknowledges
- Condition checklist (powers on, screen, keyboard/trackpad, ports, battery, charger/accessories) with required photos at pickup and return
- Rental agreement step before pickup: deposit, fixed damage fee, late-fee rule, and rent-to-own terms accepted explicitly
- Late-return handling: due date/time, overdue status, per-day late fee

### Buy Option & Rent-to-Own
- Every listing can offer rent (Rs./day) and optionally buy (Rs. total)
- "Buy this item" flow from listing page (direct purchase at shop)
- "Buy instead" action on an active rental
- Conversion amount = sale price − rent credit − deposit applied
- Rent credit: rent paid within credit window × credit percent, plus rent paid after × credit percent after window
- Purchases sold as-is with a short inspection window (default 24 hours)

### In-App Messaging
- Conversations tied to rentals
- WhatsApp deep link for shop and renter communication (pre-filled with item and rental reference)
- In-app chat kept as secondary channel

### Reviews & Ratings
- Ratings and text reviews for completed rentals

### Issue Reporting
- File issues/disputes against rentals (damage, not returned, returned late, wrong item, quality, other)

### Profile & Account
- User profiles
- Shop profiles: shop name, area, address, contact phone, WhatsApp, opening hours, verified flag

### Payments & Deposits (Manual-First)
- `PaymentHandler` abstraction with `ManualAtShopPaymentHandler`
- Shop records rent/deposit received, and later records release or deduction
- Deposit states: pending → held → released | partially deducted | forfeited
- Payment secrets never stored in the mobile app

### Renter Verification
- Shop sets "verified in person" flag after checking ID
- Optional ID photo uploaded to private storage bucket
- ID numbers never stored as plain text

### Design System (Alpine Instrument)
- Precision, premium, technical, minimal design language
- Color tokens: Carbon/Titanium neutrals with Signal Lime primary accent
- Typography: Space Grotesk (titles), Inter (body), IBM Plex Mono (monetary data, dates, IDs)
- Component library: AppButton, Card, Chip, ListingCard, RentalSummaryCard, StatusRail, BottomSheet, AlpineDialog, AlpineHeader, CustomTabBar
- 44px+ touch targets, screen-reader labels, dynamic type support, reduced-motion support
- Money formatted as PKR using IBM Plex Mono style

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native (Expo SDK 54), React 19 |
| Routing | Expo Router (file-based) |
| Language | TypeScript |
| Backend | Supabase (Auth, PostgreSQL, Realtime, Storage, Edge Functions) |
| Server State | TanStack Query v5 |
| Client State | Zustand |
| Forms | React Hook Form + Zod |
| Animations | Reanimated, Gesture Handler |
| Images | expo-image |
| Haptics | expo-haptics |
| Secure Storage | expo-secure-store |
| Fonts | @expo-google-fonts (Space Grotesk, Inter, IBM Plex Mono) |
| Testing | Jest + React Native Testing Library |
| Lint/Format | ESLint + Prettier |

## Project Structure

```
src/
├── app/                # Expo Router routes
│   ├── (auth)/         # Authentication screens
│   ├── (tabs)/         # Main tab navigation (Discover, Rentals, Inbox, Account)
│   ├── listing/[listingId]   # Listing detail with Rent / Buy section
│   ├── rental/[rentalId]     # Rental detail & request
│   ├── owner/          # Shop dashboard & listing management
│   ├── issue/[issueId]       # Issue reporting
│   ├── profile/[userId]      # User profiles
│   ├── search/         # Search results
│   └── chat/[rentalId]       # In-app messaging
├── components/         # Reusable components
│   ├── ui/             # Design system components
│   ├── feedback/       # Loading, error, empty states
│   ├── layout/         # Layout components
│   └── navigation/     # Navigation guards & headers
├── features/           # Feature modules (auth, discover, listings, rentals, messaging, owner, payments, reviews, issues)
├── services/           # External service integrations (supabase, payments, analytics, notifications, feedback)
├── repositories/       # Data access layer (Mock + Supabase implementations)
├── hooks/              # TanStack Query hooks
├── stores/             # Zustand client state
├── providers/          # App providers (Auth, Toast, Theme)
├── theme/              # Design tokens & theming (Alpine Instrument)
├── types/              # TypeScript domain types
├── schemas/            # Zod validation schemas
├── constants/          # App constants
├── utils/              # Utility functions
├── mocks/              # Mock data (Islamabad, Blue Area, PKR)
└── tests/              # Test files
```

## Requirements

- Node.js >= 22
- npm >= 10
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator
- Supabase account (for backend features)

## Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Fill in your Supabase credentials in .env
```

## Environment Setup

Copy `.env.example` to `.env` and configure:

| Variable | Description | Default |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL | `https://placeholder.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | `placeholder-key` |
| `EXPO_PUBLIC_APP_ENV` | Environment (`development`, `preview`, `production`) | `development` |
| `EXPO_PUBLIC_USE_MOCK_DATA` | Use mock data instead of Supabase (`true`/`false`) | `true` |

By default, the app runs with `EXPO_PUBLIC_USE_MOCK_DATA=true`, which uses built-in mock data for UI development without backend dependencies.

## Running

```bash
# Start the Expo development server
npm start

# Run on specific platforms
npm run android
npm run ios
npm run web
```

## Mock Data Mode

When `EXPO_PUBLIC_USE_MOCK_DATA=true`, the app uses local mock data for all features:
- Discovery feed with sample IT listings in Blue Area, Islamabad
- Rental history with various statuses
- Messaging between users
- Profile and shop management

This allows UI development to proceed independently of backend implementation.

## Supabase Setup

1. Create a Supabase project (supabase.com).
2. In the SQL editor, run `supabase/migrations/00001_initial_schema.sql`. It creates the tables, access rules, the sign-up trigger and the four storage buckets (`listing-images`, `condition-images`, `avatars`, `id-photos`).
3. Authentication > Providers: keep email on. For testing you can turn off "Confirm email" so new accounts can sign in at once.
4. Put the project URL and the publishable key (Project settings > API) in `.env`, and set `EXPO_PUBLIC_USE_MOCK_DATA=false`.
5. Restart the app. Sign up, open Profile > Add equipment, set up a shop, then add items.

`supabase/seed.sql` is for local development only: it inserts fake auth users and must not be run on a live project.

## Backend

See `BACKEND.md` for Supabase schema, Row Level Security policies, storage buckets, and Edge Function documentation.

## Design System & Interaction

See `DESIGN_SYSTEM.md` for Alpine Instrument design tokens and component documentation.

See `INTERACTION_SYSTEM.md` for the behavioral interaction specification.

## Architecture

See `ARCHITECTURE.md` for detailed architectural decisions.

## Changelog

See `CHANGELOG.md` for the GearShare → RentIT pivot history.

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage
```

## Scripts

- `npm start` - Start Expo dev server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript checks
- `npm test` - Run tests
- `npm run format` - Format code with Prettier

## License

MIT