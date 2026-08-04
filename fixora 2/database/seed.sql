-- =====================================================================
-- Fixora - Sample Seed Data
-- Password hashes below correspond to plaintext passwords noted in
-- comments (bcrypt). If you prefer, run backend/seed.py instead, which
-- hashes passwords using the same passlib config as the live API.
-- =====================================================================

-- Super Admin  (email: admin@fixora.com / password: madhuri123@)
INSERT INTO users (name, email, phone, password_hash, role, address)
VALUES (
  'Madhuri Shewale',
  'admin@fixora.com',
  '9999999999',
  '$2b$12$G7kQ1s0m0kQ1s0m0kQ1s0uH9E1o1o1o1o1o1o1o1o1o1o1o1o1o1O',  -- placeholder; use seed.py for a real bcrypt hash
  'admin',
  'Fixora HQ'
);

-- Service Categories
INSERT INTO service_categories (name, icon, description, base_price_min, base_price_max) VALUES
('Electrician', 'zap', 'Wiring, switches, fans, lighting repairs', 100, 800),
('Plumber', 'droplet', 'Leaks, pipes, taps, drainage', 100, 1500),
('Carpenter', 'hammer', 'Furniture, doors, wood work', 150, 2000),
('AC Repair', 'wind', 'Servicing, gas refill, cooling issues', 300, 3000),
('Washing Machine Repair', 'refresh-cw', 'Repairs and servicing for all brands', 200, 1500),
('Refrigerator Repair', 'box', 'Cooling issues, gas refill, part replacement', 300, 2500),
('RO Service', 'filter', 'Water purifier installation and service', 150, 1200),
('Home Cleaning', 'home', 'Deep cleaning, sanitization', 300, 2500),
('Painting', 'brush', 'Interior and exterior painting', 2000, 25000),
('CCTV Installation', 'video', 'Camera setup and monitoring', 800, 8000),
('Pest Control', 'shield', 'General and termite pest control', 500, 3500);

-- Services (references categories by name lookup via subquery)
INSERT INTO services (category_id, name, description, price_min, price_max)
SELECT id, 'Fan Repair / Installation', 'Fan repair by a Fixora-verified electrician.', 100, 400 FROM service_categories WHERE name = 'Electrician'
UNION ALL
SELECT id, 'Switchboard Repair', 'Switchboard repair by a Fixora-verified electrician.', 150, 500 FROM service_categories WHERE name = 'Electrician'
UNION ALL
SELECT id, 'Tap / Faucet Repair', 'Tap repair by a Fixora-verified plumber.', 80, 300 FROM service_categories WHERE name = 'Plumber'
UNION ALL
SELECT id, 'Pipe Leakage Fix', 'Pipe leak fix by a Fixora-verified plumber.', 150, 900 FROM service_categories WHERE name = 'Plumber'
UNION ALL
SELECT id, 'AC General Service', 'AC servicing by a Fixora-verified technician.', 400, 700 FROM service_categories WHERE name = 'AC Repair'
UNION ALL
SELECT id, 'Gas Refill', 'AC gas refill by a Fixora-verified technician.', 1500, 3000 FROM service_categories WHERE name = 'AC Repair'
UNION ALL
SELECT id, 'General Service', 'Washing machine servicing.', 300, 600 FROM service_categories WHERE name = 'Washing Machine Repair'
UNION ALL
SELECT id, 'General Service', 'Refrigerator servicing.', 300, 600 FROM service_categories WHERE name = 'Refrigerator Repair'
UNION ALL
SELECT id, 'Full Home Deep Cleaning', 'Deep cleaning service.', 1500, 4500 FROM service_categories WHERE name = 'Home Cleaning'
UNION ALL
SELECT id, '2-Camera Setup', 'CCTV installation, 2 cameras.', 3500, 6000 FROM service_categories WHERE name = 'CCTV Installation'
UNION ALL
SELECT id, 'General Pest Control', 'General pest control treatment.', 800, 1800 FROM service_categories WHERE name = 'Pest Control';

-- NOTE: For technician/customer demo accounts with correctly-hashed
-- passwords, run `python backend/seed.py` against this database instead
-- of hand-writing bcrypt hashes here.
