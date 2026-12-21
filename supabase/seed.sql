-- RentIT seed data for local development: Blue Area, Islamabad. Amounts are in paisa.
-- Mirrors src/mocks/data.ts. The auth users below have no password and cannot sign in.
-- Do not run against production.

-- Auth users (a trigger creates their profiles)
INSERT INTO auth.users (id, email, raw_user_meta_data)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'user-1@example.test', '{"full_name":"Ahmed Raza"}'),
  ('00000000-0000-0000-0000-000000000002', 'user-2@example.test', '{"full_name":"Sara Malik"}'),
  ('00000000-0000-0000-0000-000000000003', 'user-3@example.test', '{"full_name":"Ali Khan"}'),
  ('00000000-0000-0000-0000-000000000004', 'user-4@example.test', '{"full_name":"Fatima Sheikh"}'),
  ('00000000-0000-0000-0000-000000000005', 'user-5@example.test', '{"full_name":"Usman Tariq"}')
ON CONFLICT DO NOTHING;

UPDATE profiles SET location = 'Blue Area, Islamabad', bio = 'IT equipment retailer in Blue Area, Islamabad. Laptops, desktops, and networking gear.', avatar_url = 'https://randomuser.me/api/portraits/men/32.jpg', is_owner = true,
  verification_status = 'verified', rating_average = 4.8, rating_count = 24
  WHERE id = '00000000-0000-0000-0000-000000000001';
UPDATE profiles SET location = 'F-7, Islamabad', bio = 'Freelance graphic designer. Needs gear for short-term projects.', avatar_url = 'https://randomuser.me/api/portraits/women/85.jpg', is_owner = false,
  verification_status = 'verified', rating_average = 4.9, rating_count = 12
  WHERE id = '00000000-0000-0000-0000-000000000002';
UPDATE profiles SET location = 'Blue Area, Islamabad', bio = 'Computer shop owner. Specializes in refurbished laptops and monitors.', avatar_url = 'https://randomuser.me/api/portraits/men/75.jpg', is_owner = true,
  verification_status = 'verified', rating_average = 4.7, rating_count = 8
  WHERE id = '00000000-0000-0000-0000-000000000003';
UPDATE profiles SET location = 'G-10, Islamabad', bio = 'Small business owner. Renting projectors for workshops.', avatar_url = 'https://randomuser.me/api/portraits/women/44.jpg', is_owner = true,
  verification_status = 'verified', rating_average = 4.9, rating_count = 31
  WHERE id = '00000000-0000-0000-0000-000000000004';
UPDATE profiles SET location = 'Blue Area, Islamabad', bio = 'IT accessories and networking equipment retailer.', avatar_url = 'https://randomuser.me/api/portraits/men/68.jpg', is_owner = true,
  verification_status = 'unverified', rating_average = 4.2, rating_count = 5
  WHERE id = '00000000-0000-0000-0000-000000000005';

INSERT INTO shop_profiles (owner_id, shop_name, area, verified)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Ahmed Raza IT', 'Blue Area, Islamabad', true),
  ('00000000-0000-0000-0000-000000000003', 'Ali Computers', 'Blue Area, Islamabad', true),
  ('00000000-0000-0000-0000-000000000004', 'Fatima Sheikh IT', 'G-10, Islamabad', true),
  ('00000000-0000-0000-0000-000000000005', 'Usman Tech', 'Blue Area, Islamabad', false)
ON CONFLICT DO NOTHING;

INSERT INTO gear_items (id, owner_id, category, name, brand, model, description, specifications, condition, serial_number, replacement_value, included_components, status)
VALUES
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000001', 'laptops', 'Dell Latitude 5430', 'Dell', 'Latitude 5430', 'Business-grade 14-inch laptop. Intel Core i5, 16GB RAM, 512GB SSD. Perfect for office work and student use.', '{"ram":"16 GB","storage":"512 GB SSD","cpu":"Intel Core i5-1235U","gpu":"Intel Iris Xe","screenSize":"14 inch","os":"Windows 11 Pro","batteryHealth":85,"ports":"USB-C, HDMI, USB-A, Ethernet"}', 'a', 'DLT5430-2022-001', 8500000, ARRAY['Laptop', 'Charger', 'Laptop Bag'], 'available'),
  ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000001', 'laptops', 'Apple MacBook Pro 14" M2', 'Apple', 'MacBook Pro 14" M2', '14-inch MacBook Pro with M2 chip, 16GB unified memory, 512GB SSD. Excellent for creative professionals.', '{"ram":"16 GB","storage":"512 GB SSD","cpu":"Apple M2","gpu":"Apple M2 10-core GPU","screenSize":"14.2 inch","os":"macOS Sonoma","batteryHealth":92,"ports":"3x Thunderbolt 4, HDMI, SDXC, MagSafe 3"}', 'a', 'MBPM2-2023-045', 24000000, ARRAY['MacBook Pro', '67W USB-C Power Adapter', 'USB-C to MagSafe 3 Cable'], 'available'),
  ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000003', 'desktops', 'HP Pavilion Desktop', 'HP', 'Pavilion TP01', 'Desktop PC for home and office use. Intel Core i7, 16GB RAM, 1TB HDD + 256GB SSD.', '{"ram":"16 GB","storage":"1 TB HDD + 256 GB SSD","cpu":"Intel Core i7-10700","gpu":"NVIDIA GTX 1650","os":"Windows 10 Home","ports":"USB-A, USB-C, HDMI, DisplayPort, Ethernet, Audio"}', 'b', 'HPV-TP01-2021-88', 9500000, ARRAY['Desktop Tower', 'Keyboard', 'Mouse', 'Power Cable'], 'available'),
  ('00000000-0000-0000-0001-000000000004', '00000000-0000-0000-0000-000000000003', 'monitors', 'LG 27" 4K Monitor', 'LG', '27UN880-B', '27-inch 4K UHD IPS monitor with USB-C connectivity. Great for design and programming work.', '{"screenSize":"27 inch","ports":"USB-C, HDMI, DisplayPort, USB-A"}', 'a', 'LG27UN880-2022-156', 6500000, ARRAY['Monitor', 'Power Cable', 'HDMI Cable', 'USB-C Cable'], 'available'),
  ('00000000-0000-0000-0001-000000000005', '00000000-0000-0000-0000-000000000004', 'projectors', 'Epson EB-X51 Projector', 'Epson', 'EB-X51', '3600 lumens XGA projector. Ideal for seminars, workshops, and classroom presentations.', '{"ports":"HDMI, VGA, USB-A, Composite, Audio"}', 'b', 'EPSON-X51-2021-034', 5500000, ARRAY['Projector', 'Power Cable', 'VGA Cable', 'Remote Control'], 'available'),
  ('00000000-0000-0000-0001-000000000006', '00000000-0000-0000-0000-000000000005', 'networking', 'TP-Link Archer AX73 Router', 'TP-Link', 'Archer AX73', 'Dual-band Wi-Fi 6 router with 5400 Mbps speed. Ideal for offices and events needing reliable internet.', '{"ports":"1x WAN, 4x LAN Gigabit, USB 3.0"}', 'a', 'TPLINK-AX73-2023-012', 1800000, ARRAY['Router', 'Power Adapter', 'Ethernet Cable', 'Quick Install Guide'], 'available'),
  ('00000000-0000-0000-0001-000000000007', '00000000-0000-0000-0000-000000000005', 'printers', 'HP LaserJet Pro MFP M428fdw', 'HP', 'M428fdw', 'All-in-one laser printer with print, scan, copy, and fax. Duplex printing and wireless connectivity.', '{"ports":"USB, Ethernet, Wi-Fi, USB Host"}', 'b', 'HP-M428-2022-067', 7500000, ARRAY['Printer', 'Power Cable', 'Toner Cartridge', 'Installation CD'], 'available'),
  ('00000000-0000-0000-0001-000000000008', '00000000-0000-0000-0000-000000000005', 'audio_video', 'JBL EON610 Powered Speaker', 'JBL', 'EON610', '10-inch powered loudspeaker with Bluetooth. Ideal for events, presentations, and small gatherings.', '{"ports":"XLR, RCA, Bluetooth, USB"}', 'a', 'JBL-EON610-2022-201', 4200000, ARRAY['Speaker', 'Power Cable', 'User Manual'], 'available'),
  ('00000000-0000-0000-0001-000000000009', '00000000-0000-0000-0000-000000000001', 'accessories', 'Logitech MX Master 3S Mouse', 'Logitech', 'MX Master 3S', 'Wireless ergonomic mouse with MagSpeed scrolling. Great for long work sessions.', '{"ports":"USB-C, Bluetooth"}', 'a', 'LOGI-MM3S-2023-100', 1500000, ARRAY['Mouse', 'USB-C Charging Cable', 'USB Unifying Receiver'], 'available'),
  ('00000000-0000-0000-0001-000000000010', '00000000-0000-0000-0000-000000000003', 'laptops', 'Lenovo ThinkPad X1 Carbon', 'Lenovo', 'X1 Carbon Gen 9', 'Ultra-portable business laptop. Currently being serviced.', '{"ram":"16 GB","storage":"512 GB SSD","cpu":"Intel Core i7-1165G7","gpu":"Intel Iris Xe","screenSize":"14 inch","os":"Windows 11 Pro","batteryHealth":78,"ports":"2x Thunderbolt 4, HDMI, USB-A, Ethernet"}', 'b', 'TPX1-2021-555', 18000000, ARRAY['Laptop', 'Charger'], 'unlisted')
ON CONFLICT DO NOTHING;

INSERT INTO listings (id, gear_item_id, owner_id, daily_price, deposit_amount, sale_price, damage_fee_fixed, pickup_area, availability_status, min_rental_duration, policies, published_status, credit_percent, credit_window_days, credit_percent_after_window)
VALUES
  ('00000000-0000-0000-0002-000000000001', '00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000001', 250000, 8500000, 8500000, 5000000, 'Blue Area, Islamabad - Shop 12', 'available', 1, ARRAY['ID required at pickup', 'Inspect device before leaving shop', 'Return by closing time'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000002', '00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000001', 750000, 24000000, 24000000, 12000000, 'Blue Area, Islamabad - Shop 12', 'available', 1, ARRAY['ID required at pickup', 'No software installation without approval', 'Return with charger and bag'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000003', '00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000003', 150000, 9500000, 9500000, 4000000, 'Blue Area, Islamabad - Ali Computers', 'available', 2, ARRAY['ID required at pickup', 'Return in same condition', 'Office hours pickup only'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000004', '00000000-0000-0000-0001-000000000004', '00000000-0000-0000-0000-000000000003', 200000, 6500000, 6500000, 3000000, 'Blue Area, Islamabad - Ali Computers', 'available', 1, ARRAY['ID required at pickup', 'Handle screen with care', 'Return all cables'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000005', '00000000-0000-0000-0001-000000000005', '00000000-0000-0000-0000-000000000004', 300000, 5500000, 5500000, 2500000, 'G-10 Markaz, Islamabad', 'available', 1, ARRAY['ID required at pickup', 'Setup assistance available', 'Return by 6 PM'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000006', '00000000-0000-0000-0001-000000000006', '00000000-0000-0000-0000-000000000005', 100000, 1800000, 1800000, 800000, 'Blue Area, Islamabad - Usman Tech', 'available', 1, ARRAY['ID required at pickup', 'Return all cables and adapter', 'Test before leaving'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000007', '00000000-0000-0000-0001-000000000007', '00000000-0000-0000-0000-000000000005', 180000, 7500000, 7500000, 3500000, 'Blue Area, Islamabad - Usman Tech', 'available', 1, ARRAY['ID required at pickup', 'Toner not included in deposit', 'Return with power cable'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000008', '00000000-0000-0000-0001-000000000008', '00000000-0000-0000-0000-000000000005', 120000, 4200000, 4200000, 2000000, 'Blue Area, Islamabad - Usman Tech', 'available', 1, ARRAY['ID required at pickup', 'Return with power cable', 'No outdoor use without approval'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000009', '00000000-0000-0000-0001-000000000009', '00000000-0000-0000-0000-000000000001', 50000, 1500000, 1500000, 500000, 'Blue Area, Islamabad - Shop 12', 'available', 1, ARRAY['ID required at pickup', 'Return with USB receiver', 'Test before leaving'], 'published', 100, 7, 50),
  ('00000000-0000-0000-0002-000000000010', '00000000-0000-0000-0001-000000000010', '00000000-0000-0000-0000-000000000003', 400000, 18000000, 18000000, 8000000, 'Blue Area, Islamabad - Ali Computers', 'unavailable', 2, ARRAY['Currently unavailable - under service'], 'published', 100, 7, 50)
ON CONFLICT DO NOTHING;

INSERT INTO listing_images (id, listing_id, storage_path, sort_order, image_type)
VALUES
  ('00000000-0000-0000-0004-000000000001', '00000000-0000-0000-0002-000000000001', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000002', '00000000-0000-0000-0002-000000000001', 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&h=800&fit=crop&auto=format', 1, 'gallery'),
  ('00000000-0000-0000-0004-000000000003', '00000000-0000-0000-0002-000000000002', 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000004', '00000000-0000-0000-0002-000000000002', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&h=800&fit=crop&auto=format', 1, 'gallery'),
  ('00000000-0000-0000-0004-000000000005', '00000000-0000-0000-0002-000000000003', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000006', '00000000-0000-0000-0002-000000000003', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=800&h=800&fit=crop&auto=format', 1, 'gallery'),
  ('00000000-0000-0000-0004-000000000007', '00000000-0000-0000-0002-000000000004', 'https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000008', '00000000-0000-0000-0002-000000000004', 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=800&h=800&fit=crop&auto=format', 1, 'gallery'),
  ('00000000-0000-0000-0004-000000000009', '00000000-0000-0000-0002-000000000005', 'https://images.unsplash.com/photo-1535016120720-40c646be5580?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000010', '00000000-0000-0000-0002-000000000005', 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&h=800&fit=crop&auto=format', 1, 'gallery'),
  ('00000000-0000-0000-0004-000000000011', '00000000-0000-0000-0002-000000000006', 'https://images.unsplash.com/photo-1606904825846-647eb07f5be2?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000012', '00000000-0000-0000-0002-000000000006', 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&h=800&fit=crop&auto=format', 1, 'gallery'),
  ('00000000-0000-0000-0004-000000000013', '00000000-0000-0000-0002-000000000007', 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000014', '00000000-0000-0000-0002-000000000008', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000015', '00000000-0000-0000-0002-000000000008', 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&h=800&fit=crop&auto=format', 1, 'gallery'),
  ('00000000-0000-0000-0004-000000000016', '00000000-0000-0000-0002-000000000009', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000017', '00000000-0000-0000-0002-000000000009', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&h=800&fit=crop&auto=format', 1, 'gallery'),
  ('00000000-0000-0000-0004-000000000018', '00000000-0000-0000-0002-000000000010', 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&h=800&fit=crop&auto=format', 0, 'primary'),
  ('00000000-0000-0000-0004-000000000019', '00000000-0000-0000-0002-000000000010', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&h=800&fit=crop&auto=format', 1, 'gallery')
ON CONFLICT DO NOTHING;

INSERT INTO rentals (id, listing_id, renter_id, owner_id, start_date, end_date, due_date, pickup_window, return_window, intended_use, rental_charge, fees, deposit_hold, late_fee_per_day, status)
VALUES
  ('00000000-0000-0000-0003-000000000001', '00000000-0000-0000-0002-000000000001', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '2026-08-15', '2026-08-18', '2026-08-18', '2026-08-15 09:00 - 11:00', '2026-08-18 17:00 - 19:00', 'Client presentation at local conference', 750000, 50000, 8500000, 50000, 'confirmed'),
  ('00000000-0000-0000-0003-000000000002', '00000000-0000-0000-0002-000000000002', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', '2026-09-01', '2026-09-02', '2026-09-02', NULL, NULL, 'Video editing workshop', 750000, 60000, 24000000, 100000, 'confirmed'),
  ('00000000-0000-0000-0003-000000000003', '00000000-0000-0000-0002-000000000003', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', '2026-12-28T19:21:58.538Z', '2026-12-30T19:21:58.538Z', '2026-12-30T19:21:58.538Z', NULL, NULL, 'Office setup for new startup', 300000, 15000, 9500000, 25000, 'request_sent'),
  ('00000000-0000-0000-0003-000000000004', '00000000-0000-0000-0002-000000000004', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', '2026-11-14T19:21:58.538Z', '2026-11-17T19:21:58.538Z', '2026-11-17T19:21:58.538Z', NULL, NULL, 'Home office setup', 400000, 40000, 6500000, 20000, 'completed'),
  ('00000000-0000-0000-0003-000000000005', '00000000-0000-0000-0002-000000000007', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', '2026-10-15T19:21:58.538Z', '2026-10-17T19:21:58.538Z', '2026-10-17T19:21:58.538Z', NULL, NULL, 'Document printing for event', 180000, 11000, 7500000, 20000, 'cancelled'),
  ('00000000-0000-0000-0003-000000000006', '00000000-0000-0000-0002-000000000008', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000005', '2026-12-12T19:21:58.538Z', '2026-12-15T19:21:58.538Z', '2026-12-15T19:21:58.538Z', NULL, NULL, 'Corporate event audio setup', 240000, 24000, 4200000, 30000, 'active'),
  ('00000000-0000-0000-0003-000000000007', '00000000-0000-0000-0002-000000000004', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', '2026-12-24T19:21:58.538Z', '2026-12-27T19:21:58.538Z', '2026-12-27T19:21:58.538Z', NULL, NULL, 'Design workshop', 600000, 60000, 6500000, 20000, 'confirmed')
ON CONFLICT DO NOTHING;

INSERT INTO messages (id, rental_id, sender_id, body, message_type)
VALUES
  ('00000000-0000-0000-0005-000000000001', '00000000-0000-0000-0003-000000000001', '00000000-0000-0000-0000-000000000002', 'Hi! Is the Dell Latitude available for August 15-18?', 'text'),
  ('00000000-0000-0000-0005-000000000002', '00000000-0000-0000-0003-000000000001', '00000000-0000-0000-0000-000000000001', 'Yes, it''s available! I''ll confirm the booking.', 'text'),
  ('00000000-0000-0000-0005-000000000003', '00000000-0000-0000-0003-000000000002', '00000000-0000-0000-0000-000000000001', 'Thanks for confirming the MacBook Pro!', 'text'),
  ('00000000-0000-0000-0005-000000000004', '00000000-0000-0000-0003-000000000002', '00000000-0000-0000-0000-000000000003', 'Pickup is confirmed for 9 AM — see you at Ali Computers, Blue Area.', 'text'),
  ('00000000-0000-0000-0005-000000000005', '00000000-0000-0000-0003-000000000003', '00000000-0000-0000-0000-000000000001', 'Hi Fatima — is the LG monitor available Sept 1-2?', 'text'),
  ('00000000-0000-0000-0005-000000000006', '00000000-0000-0000-0003-000000000003', '00000000-0000-0000-0000-000000000004', 'Yes! I can meet at G-10 Markaz for pickup.', 'text'),
  ('00000000-0000-0000-0005-000000000007', '00000000-0000-0000-0003-000000000004', '00000000-0000-0000-0000-000000000003', 'Thanks for returning the monitor — all looks great.', 'text'),
  ('00000000-0000-0000-0005-000000000008', '00000000-0000-0000-0003-000000000005', '00000000-0000-0000-0000-000000000005', 'No problem at all — hope to see you again soon.', 'text')
ON CONFLICT DO NOTHING;
