# RentIT Backend

## Why Supabase

Supabase provides:
- PostgreSQL database with Row Level Security
- Authentication (email/password, OAuth)
- Storage for equipment and condition images
- Realtime subscriptions for messaging and updates
- Edge Functions for trusted server-side operations
- Future: Stripe webhook handling

## Initial Schema

The database schema is defined in `supabase/migrations/00001_initial_schema.sql`.

### Tables

- **profiles** - User profiles with renter/owner roles (created automatically at sign-up)
- **shop_profiles** - Shop name, area, contact details, opening hours, verified flag
- **renter_verifications** - In-person ID check recorded by the shop
- **gear_items** - Equipment catalog
- **listings** - Rental listings with pricing and availability
- **listing_images** - Equipment photos
- **rentals** - Rental transactions with status tracking
- **messages** - In-app messaging
- **condition_records** - Pickup/return condition documentation
- **condition_images** - Condition documentation photos
- **saved_listings** - User wishlists
- **reviews** - Ratings and feedback
- **issues** - Dispute and issue reporting

All monetary amounts stored as integer minor units (paisa).

### Rental Statuses

| User-Facing Label | Database Value |
|---|---|
| Request Sent | `request_sent` |
| Confirmed | `confirmed` |
| Picked Up | `picked_up` |
| Active | `active` |
| Returned | `returned` |
| Checked | `checked` |
| Complete | `completed` |
| Cancelled | `cancelled` |
| Overdue | `overdue` |
| Converted to Purchase | `converted_to_purchase` |

## RLS Strategy

Row Level Security is enabled on all tables. Policies follow least privilege:

- **Profiles**: Public read, self-update; `verification_status` and ratings can only be set by an admin
- **Shop Profiles**: Public read, self-managed; `verified` can only be set by an admin
- **Gear Items**: Public read except unlisted, owner full access
- **Renter Verifications**: Renter reads own; shops with a rental from that renter read and record
- **Listings**: Public read for published, owner full access
- **Rentals**: Participants only. A trigger sets a new request's status and price from the listing; after that the renter can edit pickup/return notes and cancel before pickup, and only the shop changes money, dates, terms and other statuses
- **Messages**: Only the rental's renter or shop can read or post
- **Condition Records**: Rental participants
- **Saved Listings**: Self-managed
- **Reviews**: Public read, create for completed rentals only
- **Issues**: Only the rental's renter or shop can report

## Storage Buckets

- `listing-images` - Public, for equipment photos
- `condition-images` - Public, for condition documentation
- `avatars` - Public, for profile pictures
- `id-photos` - Private; the renter and shops they rent from can view

## Edge Function Responsibilities

Future Edge Functions will handle:
- Stripe payment intent creation
- Webhook signature verification
- Payout processing
- Admin operations
- Background tasks (reminders, status transitions)

## Future Stripe Integration

Stripe will handle:
- Rental payments (authorization, capture)
- Security deposit holds and release
- Refunds and partial refunds
- Owner payouts
- Payment webhooks for status updates

The payment abstraction (`PaymentHandler` interface) is already in place to decouple payment logic from UI components.
