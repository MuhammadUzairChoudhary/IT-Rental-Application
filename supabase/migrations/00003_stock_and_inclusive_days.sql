-- A listing can have several identical units, and a request can ask for some of them.
ALTER TABLE listings ADD COLUMN stock INTEGER NOT NULL DEFAULT 1 CHECK (stock > 0);
ALTER TABLE rentals ADD COLUMN quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0);

-- The pickup day and the return day both count, and every unit is charged.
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
  IF NEW.quantity > l.stock THEN
    RAISE EXCEPTION 'Only % in stock', l.stock;
  END IF;

  NEW.owner_id := l.owner_id;
  NEW.status := 'request_sent';
  NEW.rental_charge := l.daily_price * GREATEST(1, NEW.end_date - NEW.start_date + 1) * NEW.quantity;
  NEW.fees := ROUND(NEW.rental_charge * 0.10);
  NEW.deposit_hold := l.deposit_amount * NEW.quantity;
  NEW.late_fee_per_day := ROUND(l.daily_price * 0.05) * NEW.quantity;
  NEW.due_date := NEW.end_date;
  NEW.rent_to_own_credit_applied := 0;
  NEW.converted_to_purchase_at := NULL;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

NOTIFY pgrst, 'reload schema';
