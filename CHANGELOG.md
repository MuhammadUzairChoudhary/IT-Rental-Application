# Changelog

## Unreleased - GearShare to RentIT

- Pivoted from outdoor gear to IT equipment rental (with optional buy), pickup and return at the shop.
- Database schema and seed data rewritten for IT equipment, shops, ID verification and private ID photos.
- Shops can set up their profile, add and edit equipment with photos, publish or hide items, and accept requests and hand over / return items.
- Real Supabase data layer for listings, rentals, chat, profiles and reviews (the app still runs on sample data when `EXPO_PUBLIC_USE_MOCK_DATA=true`).
- Web loads faster: text shows in a system font while fonts download.
- Fixed broken sample photos; removed made-up distances.
- Prices show in rupees everywhere.
- "Rent Now" opens the real request form, with a date picker; the old demo flow is gone and the rental page shows the saved rental.
- Listing pages show only what the shop entered (specs, condition, rules); invented text removed.
- "See All" and category search return results.
- Clearer layouts: labelled rental progress, tidier shop screens and request form, plain profile cover.
