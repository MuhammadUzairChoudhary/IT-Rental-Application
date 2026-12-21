-- RentIT Initial Schema
-- Migration 00001: IT equipment rental (with optional buy), pickup and return at the shop.
--
-- Column names and allowed values mirror src/types. Money is integer minor units (paisa).
-- Table names keep "gear_*" to match the TypeScript types.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- PROFILES
-- ============================================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  location TEXT,
  bio TEXT,
  is_renter BOOLEAN NOT NULL DEFAULT true,
  is_owner BOOLEAN NOT NULL DEFAULT false,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending', 'verified', 'suspended')),
  rating_average NUMERIC(3,2),
  rating_count INTEGER NOT NULL DEFAULT 0,
  last_active_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_verification ON profiles(verification_status);

-- ============================================================================
-- SHOP PROFILES
-- ============================================================================
CREATE TABLE shop_profiles (
  owner_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  shop_name TEXT NOT NULL,
  area TEXT,
  address TEXT,
  contact_phone TEXT,
  whatsapp_number TEXT,
  opening_hours TEXT,
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- GEAR ITEMS (IT equipment)
-- ============================================================================
CREATE TABLE gear_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL
    CHECK (category IN ('laptops','desktops','monitors','projectors','networking','printers','audio_video','accessories','other')),
  name TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  description TEXT NOT NULL,
  specifications JSONB,
  condition TEXT NOT NULL CHECK (condition IN ('a','b','c')),
  serial_number TEXT,
  replacement_value INTEGER NOT NULL CHECK (replacement_value > 0),
  included_components TEXT[],
  status TEXT NOT NULL DEFAULT 'available'
    CHECK (status IN ('available','reserved','rented','sold','unlisted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_gear_items_owner ON gear_items(owner_id);
CREATE INDEX idx_gear_items_category ON gear_items(category);
CREATE INDEX idx_gear_items_status ON gear_items(status);

-- ============================================================================
-- LISTINGS
-- ============================================================================
CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gear_item_id UUID NOT NULL REFERENCES gear_items(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  daily_price INTEGER NOT NULL CHECK (daily_price > 0),
  deposit_amount INTEGER NOT NULL CHECK (deposit_amount >= 0),
  sale_price INTEGER CHECK (sale_price > 0), -- NULL means rent only
  damage_fee_fixed INTEGER NOT NULL DEFAULT 0 CHECK (damage_fee_fixed >= 0),
  pickup_area TEXT,
  availability_status TEXT NOT NULL DEFAULT 'available'
    CHECK (availability_status IN ('available','unavailable','booked')),
  min_rental_duration INTEGER NOT NULL DEFAULT 1 CHECK (min_rental_duration > 0),
  policies TEXT[],
  published_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (published_status IN ('draft','published','archived')),
  -- Rent-to-own: share of rent credited toward the sale price
  credit_percent INTEGER NOT NULL DEFAULT 100 CHECK (credit_percent BETWEEN 0 AND 100),
  credit_window_days INTEGER NOT NULL DEFAULT 7 CHECK (credit_window_days >= 0),
  credit_percent_after_window INTEGER NOT NULL DEFAULT 50 CHECK (credit_percent_after_window BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_listings_owner ON listings(owner_id);
CREATE INDEX idx_listings_gear_item ON listings(gear_item_id);
CREATE INDEX idx_listings_published ON listings(published_status) WHERE published_status = 'published';
CREATE INDEX idx_listings_availability ON listings(availability_status) WHERE availability_status = 'available';

-- ============================================================================
-- LISTING IMAGES
-- ============================================================================
CREATE TABLE listing_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  image_type TEXT NOT NULL DEFAULT 'gallery'
    CHECK (image_type IN ('primary','gallery','condition')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_listing_images_listing ON listing_images(listing_id);
CREATE INDEX idx_listing_images_primary ON listing_images(listing_id, sort_order);

-- ============================================================================
-- RENTALS
-- ============================================================================
CREATE TYPE rental_status AS ENUM (
  'request_sent',
  'confirmed',
  'picked_up',
  'active',
  'returned',
  'checked',
  'completed',
  'cancelled',
  'overdue',
  'converted_to_purchase'
);

CREATE TABLE rentals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  renter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  due_date TIMESTAMPTZ,
  pickup_window TEXT,
  return_window TEXT,
  intended_use TEXT,
  rental_charge INTEGER NOT NULL CHECK (rental_charge >= 0),
  fees INTEGER NOT NULL DEFAULT 0 CHECK (fees >= 0),
  deposit_hold INTEGER NOT NULL DEFAULT 0 CHECK (deposit_hold >= 0),
  late_fee_per_day INTEGER CHECK (late_fee_per_day >= 0),
  status rental_status NOT NULL DEFAULT 'request_sent',
  rent_to_own_credit_applied INTEGER NOT NULL DEFAULT 0 CHECK (rent_to_own_credit_applied >= 0),
  converted_to_purchase_at TIMESTAMPTZ,
  accepted_terms_snapshot JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_dates CHECK (end_date >= start_date)
);

CREATE INDEX idx_rentals_renter ON rentals(renter_id);
CREATE INDEX idx_rentals_owner ON rentals(owner_id);
CREATE INDEX idx_rentals_listing ON rentals(listing_id);
CREATE INDEX idx_rentals_status ON rentals(status);
CREATE INDEX idx_rentals_dates ON rentals(start_date, end_date);

-- ============================================================================
-- RENTER VERIFICATIONS (shop checks ID in person)
-- ============================================================================
-- ID numbers are never stored; only an optional photo in a private bucket.
CREATE TABLE renter_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  renter_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  verified BOOLEAN NOT NULL DEFAULT false,
  verified_at TIMESTAMPTZ,
  verified_by_shop_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  id_photo_storage_path TEXT,
  privacy_notice_accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- MESSAGES
-- ============================================================================
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rental_id UUID NOT NULL REFERENCES rentals(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text'
    CHECK (message_type IN ('text','system','image','status_update')),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_rental ON messages(rental_id);
CREATE INDEX idx_messages_created ON messages(rental_id, created_at);

-- ============================================================================
-- CONVERSATION STATES (each user's own archive / delete flags for a chat)
-- ============================================================================
CREATE TABLE conversation_states (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rental_id UUID NOT NULL REFERENCES rentals(id) ON DELETE CASCADE,
  archived BOOLEAN NOT NULL DEFAULT false,
  deleted BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, rental_id)
);

-- ============================================================================
-- CONDITION RECORDS
-- ============================================================================
CREATE TABLE condition_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rental_id UUID NOT NULL REFERENCES rentals(id) ON DELETE CASCADE,
  record_type TEXT NOT NULL CHECK (record_type IN ('pickup','return')),
  submitted_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  notes TEXT,
  -- [{ "item": "powers_on", "pass": true, "note": null }, ...]
  check_results JSONB,
  confirmation_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (confirmation_status IN ('pending','confirmed_by_renter','confirmed_by_owner','disputed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_condition_records_rental ON condition_records(rental_id);

CREATE TABLE condition_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  condition_record_id UUID NOT NULL REFERENCES condition_records(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_condition_images_record ON condition_images(condition_record_id);

-- ============================================================================
-- SAVED LISTINGS
-- ============================================================================
CREATE TABLE saved_listings (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, listing_id)
);

-- ============================================================================
-- REVIEWS
-- ============================================================================
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rental_id UUID NOT NULL REFERENCES rentals(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reviewed_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  rating JSONB NOT NULL,
  feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT one_review_per_rental UNIQUE (rental_id, reviewer_id)
);

CREATE INDEX idx_reviews_reviewed_user ON reviews(reviewed_user_id);
CREATE INDEX idx_reviews_listing ON reviews(listing_id);

-- ============================================================================
-- ISSUES
-- ============================================================================
CREATE TYPE issue_status AS ENUM ('open', 'investigating', 'resolved', 'dismissed');
CREATE TYPE issue_resolution AS ENUM ('refund_renter', 'charge_renter', 'partial_refund', 'no_action', 'other');

CREATE TABLE issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rental_id UUID NOT NULL REFERENCES rentals(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  issue_type TEXT NOT NULL
    CHECK (issue_type IN ('damage','not_returned','returned_late','wrong_item','quality','other')),
  description TEXT NOT NULL,
  status issue_status NOT NULL DEFAULT 'open',
  resolution issue_resolution,
  financial_adjustment INTEGER CHECK (financial_adjustment IS NULL OR financial_adjustment >= 0),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_issues_rental ON issues(rental_id);
CREATE INDEX idx_issues_status ON issues(status);

-- ============================================================================
-- TRIGGERS
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shop_profiles_updated_at
  BEFORE UPDATE ON shop_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_gear_items_updated_at
  BEFORE UPDATE ON gear_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_listings_updated_at
  BEFORE UPDATE ON listings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rentals_updated_at
  BEFORE UPDATE ON rentals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_renter_verifications_updated_at
  BEFORE UPDATE ON renter_verifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_issues_updated_at
  BEFORE UPDATE ON issues FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- A rental can never be moved to another listing, renter or shop. ID-photo access
-- depends on this: otherwise a shop could repoint its own rental at any user.
CREATE OR REPLACE FUNCTION keep_rental_parties()
RETURNS TRIGGER AS $$
BEGIN
  IF (NEW.listing_id, NEW.renter_id, NEW.owner_id)
     IS DISTINCT FROM (OLD.listing_id, OLD.renter_id, OLD.owner_id) THEN
    RAISE EXCEPTION 'A rental''s listing, renter and shop cannot be changed';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER keep_rental_parties
  BEFORE UPDATE ON rentals FOR EACH ROW EXECUTE FUNCTION keep_rental_parties();

-- A new request from the app always starts as "request_sent", with the price taken
-- from the listing, whatever the app sends. Admin and seed inserts are left alone.
-- The formula matches src/utils/rentalTerms.ts.
CREATE OR REPLACE FUNCTION set_rental_terms()
RETURNS TRIGGER AS $$
DECLARE
  l listings%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  SELECT * INTO l FROM listings
    WHERE id = NEW.listing_id AND deleted_at IS NULL
      AND published_status = 'published' AND availability_status = 'available';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Listing is not available';
  END IF;
  IF l.owner_id = NEW.renter_id THEN
    RAISE EXCEPTION 'You cannot rent your own listing';
  END IF;

  NEW.owner_id := l.owner_id;
  NEW.status := 'request_sent';
  NEW.rental_charge := l.daily_price * GREATEST(1, NEW.end_date - NEW.start_date);
  NEW.fees := ROUND(NEW.rental_charge * 0.10);
  NEW.deposit_hold := l.deposit_amount;
  NEW.late_fee_per_day := ROUND(l.daily_price * 0.05);
  NEW.due_date := NEW.end_date;
  NEW.rent_to_own_credit_applied := 0;
  NEW.converted_to_purchase_at := NULL;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_rental_terms
  BEFORE INSERT ON rentals FOR EACH ROW EXECUTE FUNCTION set_rental_terms();

-- The renter can edit their own notes and cancel before pickup. Money, dates and
-- every other status change belong to the shop.
CREATE OR REPLACE FUNCTION guard_rental_changes()
RETURNS TRIGGER AS $$
DECLARE
  renter_may_edit TEXT[] := ARRAY[
    'pickup_window', 'return_window', 'intended_use', 'status', 'updated_at'
  ];
BEGIN
  IF auth.uid() IS NULL OR auth.uid() = OLD.owner_id THEN
    RETURN NEW;
  END IF;
  IF (to_jsonb(NEW) - renter_may_edit) IS DISTINCT FROM (to_jsonb(OLD) - renter_may_edit) THEN
    RAISE EXCEPTION 'Only the shop can change the price, dates or terms of a rental';
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status
     AND NOT (NEW.status = 'cancelled' AND OLD.status IN ('request_sent', 'confirmed')) THEN
    RAISE EXCEPTION 'Only the shop can change the status of a rental';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER guard_rental_changes
  BEFORE UPDATE ON rentals FOR EACH ROW EXECUTE FUNCTION guard_rental_changes();

-- Create the profile row when someone signs up (the app sends full_name as metadata).
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), 'New user'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE gear_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE rentals ENABLE ROW LEVEL SECURITY;
ALTER TABLE renter_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE condition_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE condition_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);
-- verification_status and ratings are not listed, so only an admin can set them.
REVOKE UPDATE ON profiles FROM anon, authenticated;
GRANT UPDATE (full_name, avatar_url, location, bio, is_renter, is_owner, last_active_at)
  ON profiles TO authenticated;

-- Shop profiles: public, edited by the shop. "verified" is set by an admin only.
CREATE POLICY "Shop profiles are viewable by everyone"
  ON shop_profiles FOR SELECT USING (true);
CREATE POLICY "Owners can create their shop profile"
  ON shop_profiles FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners can update their shop profile"
  ON shop_profiles FOR UPDATE USING (owner_id = auth.uid());

REVOKE INSERT, UPDATE ON shop_profiles FROM anon, authenticated;
GRANT INSERT (owner_id, shop_name, area, address, contact_phone, whatsapp_number, opening_hours)
  ON shop_profiles TO authenticated;
GRANT UPDATE (shop_name, area, address, contact_phone, whatsapp_number, opening_hours)
  ON shop_profiles TO authenticated;

-- Gear items: everything except unlisted items is public
CREATE POLICY "Anyone can view listed gear items"
  ON gear_items FOR SELECT USING (status <> 'unlisted' OR owner_id = auth.uid());
CREATE POLICY "Owners can insert gear items"
  ON gear_items FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners can update their gear items"
  ON gear_items FOR UPDATE USING (owner_id = auth.uid());
CREATE POLICY "Owners can delete their gear items"
  ON gear_items FOR DELETE USING (owner_id = auth.uid());

-- Listings
CREATE POLICY "Anyone can view published listings"
  ON listings FOR SELECT USING (published_status = 'published' OR owner_id = auth.uid());
CREATE POLICY "Owners can create listings"
  ON listings FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners can update their listings"
  ON listings FOR UPDATE USING (owner_id = auth.uid());
CREATE POLICY "Owners can delete their listings"
  ON listings FOR DELETE USING (owner_id = auth.uid());

-- Listing images
CREATE POLICY "Listing images viewable with listing"
  ON listing_images FOR SELECT
  USING (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_images.listing_id));
CREATE POLICY "Owners can manage listing images"
  ON listing_images FOR ALL
  USING (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_images.listing_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_images.listing_id AND owner_id = auth.uid()));

-- Rentals: participants only
CREATE POLICY "Participants can view rentals"
  ON rentals FOR SELECT USING (renter_id = auth.uid() OR owner_id = auth.uid());
CREATE POLICY "Renters can create rental requests"
  ON rentals FOR INSERT WITH CHECK (renter_id = auth.uid());
CREATE POLICY "Participants can update rentals"
  ON rentals FOR UPDATE USING (renter_id = auth.uid() OR owner_id = auth.uid());

-- Renter verifications: the renter reads their own; a shop with a rental from
-- that renter can read and record the in-person check.
CREATE POLICY "Renter and their shops can view verification"
  ON renter_verifications FOR SELECT
  USING (
    renter_id = auth.uid()
    OR EXISTS (SELECT 1 FROM rentals r
               WHERE r.renter_id = renter_verifications.renter_id AND r.owner_id = auth.uid())
  );
CREATE POLICY "Shops can record verification"
  ON renter_verifications FOR INSERT
  WITH CHECK (
    renter_id <> auth.uid()
    AND verified_by_shop_id = auth.uid()
    AND EXISTS (SELECT 1 FROM rentals r
                WHERE r.renter_id = renter_verifications.renter_id AND r.owner_id = auth.uid())
  );
CREATE POLICY "Shops can update verification"
  ON renter_verifications FOR UPDATE
  USING (
    renter_id <> auth.uid()
    AND EXISTS (SELECT 1 FROM rentals r
                WHERE r.renter_id = renter_verifications.renter_id AND r.owner_id = auth.uid())
  )
  WITH CHECK (renter_id <> auth.uid() AND verified_by_shop_id = auth.uid());

-- Messages: rental participants
CREATE POLICY "Participants can view messages"
  ON messages FOR SELECT
  USING (EXISTS (SELECT 1 FROM rentals r WHERE r.id = messages.rental_id
                 AND (r.renter_id = auth.uid() OR r.owner_id = auth.uid())));
CREATE POLICY "Participants can send messages as themselves"
  ON messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (SELECT 1 FROM rentals r WHERE r.id = messages.rental_id
                AND (r.renter_id = auth.uid() OR r.owner_id = auth.uid()))
  );

-- The person who received a message can mark it read or unread; nothing else changes.
CREATE POLICY "Recipients can mark messages read"
  ON messages FOR UPDATE
  USING (
    sender_id <> auth.uid()
    AND EXISTS (SELECT 1 FROM rentals r WHERE r.id = messages.rental_id
                AND (r.renter_id = auth.uid() OR r.owner_id = auth.uid()))
  );
REVOKE UPDATE ON messages FROM anon, authenticated;
GRANT UPDATE (read_at) ON messages TO authenticated;

CREATE POLICY "Users manage their own conversation states"
  ON conversation_states FOR ALL
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Condition records and photos: rental participants
CREATE POLICY "Participants can view condition records"
  ON condition_records FOR SELECT
  USING (EXISTS (SELECT 1 FROM rentals r WHERE r.id = condition_records.rental_id
                 AND (r.renter_id = auth.uid() OR r.owner_id = auth.uid())));
CREATE POLICY "Participants can create condition records"
  ON condition_records FOR INSERT
  WITH CHECK (submitted_by = auth.uid() AND EXISTS (SELECT 1 FROM rentals r WHERE r.id = condition_records.rental_id
                      AND (r.renter_id = auth.uid() OR r.owner_id = auth.uid())));
CREATE POLICY "Condition images viewable with record"
  ON condition_images FOR SELECT
  USING (EXISTS (SELECT 1 FROM condition_records c WHERE c.id = condition_images.condition_record_id));
CREATE POLICY "Participants can add condition images"
  ON condition_images FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM condition_records c WHERE c.id = condition_images.condition_record_id));

-- Saved listings
CREATE POLICY "Users can view own saved listings"
  ON saved_listings FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can save listings"
  ON saved_listings FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can remove saved listings"
  ON saved_listings FOR DELETE USING (user_id = auth.uid());

-- Reviews
CREATE POLICY "Reviews are viewable by everyone"
  ON reviews FOR SELECT USING (true);
CREATE POLICY "Users can create reviews for completed rentals"
  ON reviews FOR INSERT WITH CHECK (
    reviewer_id = auth.uid()
    AND EXISTS (SELECT 1 FROM rentals r WHERE r.id = reviews.rental_id
                AND r.status = 'completed'
                AND (r.renter_id = auth.uid() OR r.owner_id = auth.uid()))
  );

-- Issues
CREATE POLICY "Participants can view issues"
  ON issues FOR SELECT
  USING (EXISTS (SELECT 1 FROM rentals r WHERE r.id = issues.rental_id
                 AND (r.renter_id = auth.uid() OR r.owner_id = auth.uid())));
CREATE POLICY "Participants can create issues"
  ON issues FOR INSERT
  WITH CHECK (
    reporter_id = auth.uid()
    AND EXISTS (SELECT 1 FROM rentals r WHERE r.id = issues.rental_id
                AND (r.renter_id = auth.uid() OR r.owner_id = auth.uid()))
  );

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public) VALUES
  ('listing-images', 'listing-images', true),
  ('condition-images', 'condition-images', true),
  ('avatars', 'avatars', true),
  ('id-photos', 'id-photos', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view listing images"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('listing-images', 'condition-images', 'avatars'));
CREATE POLICY "Authenticated users can upload images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('listing-images', 'condition-images', 'avatars')
    AND auth.role() = 'authenticated'
  );

-- ID photos live at id-photos/<renter id>/<file>
CREATE POLICY "Renters can upload their ID photo"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'id-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Renter and their shops can view ID photo"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'id-photos'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (SELECT 1 FROM public.rentals r
                 WHERE r.renter_id::text = (storage.foldername(objects.name))[1]
                 AND r.owner_id = auth.uid())
    )
  );
