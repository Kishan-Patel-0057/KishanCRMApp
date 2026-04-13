INSERT INTO users (id, full_name, email, password_hash, role)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Ava Sales Admin', 'admin@crmapp.local', '$2a$10$nsQuHMm3BgrI0gF2PG3WE.ySVzs6FPhRkxOnCE/x6lv10bfspTBhm', 'admin'),
  ('22222222-2222-2222-2222-222222222222', 'Rohit Sales Rep', 'rep@crmapp.local', '$2a$10$ZE1zEnYB8HTzpZfPipNESee/s/QFRc4zcdWBvLH17ZHvJ4562dosy', 'sales_rep')
ON CONFLICT (email) DO UPDATE
SET
  full_name = EXCLUDED.full_name,
  password_hash = EXCLUDED.password_hash,
  role = EXCLUDED.role;

INSERT INTO companies (id, name, industry, website, phone, owner_id)
VALUES
  ('33333333-3333-3333-3333-333333333333', 'Northstar Retail', 'Retail', 'https://northstar.example', '+1 202 555 0111', '22222222-2222-2222-2222-222222222222'),
  ('44444444-4444-4444-4444-444444444444', 'Atlas Manufacturing', 'Manufacturing', 'https://atlas.example', '+1 202 555 0112', '11111111-1111-1111-1111-111111111111')
ON CONFLICT (id) DO NOTHING;

INSERT INTO contacts (id, first_name, last_name, email, phone, title, company_id, owner_id)
VALUES
  ('55555555-5555-5555-5555-555555555555', 'Mia', 'Cole', 'mia.cole@northstar.example', '+1 202 555 0141', 'Procurement Manager', '33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222'),
  ('66666666-6666-6666-6666-666666666666', 'Arjun', 'Mehta', 'arjun.mehta@atlas.example', '+1 202 555 0142', 'Operations Head', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111')
ON CONFLICT (id) DO NOTHING;

INSERT INTO leads (id, first_name, last_name, email, phone, company_name, source, status, owner_id)
VALUES
  ('77777777-7777-7777-7777-777777777777', 'Elena', 'Park', 'elena.park@example.com', '+1 202 555 0161', 'Zenith Foods', 'Website', 'new', '22222222-2222-2222-2222-222222222222'),
  ('88888888-8888-8888-8888-888888888888', 'Noah', 'Kim', 'noah.kim@example.com', '+1 202 555 0162', 'Harbor Logistics', 'Referral', 'qualified', '11111111-1111-1111-1111-111111111111')
ON CONFLICT (id) DO NOTHING;

INSERT INTO deals (id, name, value, stage, expected_close_date, company_id, contact_id, owner_id)
VALUES
  ('99999999-9999-9999-9999-999999999999', 'Northstar Renewal', 24000, 'proposal', CURRENT_DATE + INTERVAL '21 days', '33333333-3333-3333-3333-333333333333', '55555555-5555-5555-5555-555555555555', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Atlas Expansion', 60000, 'negotiation', CURRENT_DATE + INTERVAL '35 days', '44444444-4444-4444-4444-444444444444', '66666666-6666-6666-6666-666666666666', '11111111-1111-1111-1111-111111111111')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, due_date, owner_id, lead_id, deal_id)
VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Follow up with Elena Park', 'Schedule qualification call and confirm budget.', 'todo', 'high', CURRENT_DATE + INTERVAL '1 day', '22222222-2222-2222-2222-222222222222', '77777777-7777-7777-7777-777777777777', NULL),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Send Atlas proposal revision', 'Update security appendix and pricing note.', 'in_progress', 'medium', CURRENT_DATE + INTERVAL '3 days', '11111111-1111-1111-1111-111111111111', NULL, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')
ON CONFLICT (id) DO NOTHING;

INSERT INTO notes (id, body, author_id, lead_id, deal_id)
VALUES
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Lead requested a call early next week after internal review.', '22222222-2222-2222-2222-222222222222', '77777777-7777-7777-7777-777777777777', NULL),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Decision committee asked for legal and security clarifications.', '11111111-1111-1111-1111-111111111111', NULL, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')
ON CONFLICT (id) DO NOTHING;
