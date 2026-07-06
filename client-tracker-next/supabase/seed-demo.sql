-- =====================================================================
-- OPTIONAL demo data (the 14 sample clients from the design prototype)
-- Run AFTER schema.sql and AFTER creating your first user.
--
-- HOW TO USE:
--   1. Sign up in the app (or create a user in Supabase Auth).
--   2. Find the user's UUID: Authentication -> Users -> copy ID.
--   3. Replace YOUR_USER_ID below (keep the quotes) and run.
-- =====================================================================

do $$
declare
  uid uuid := 'YOUR_USER_ID';
  cid uuid;
begin
  -- Riya Meena
  insert into public.clients (user_id, name, phone, email, address, status, followup_date, followup_time, reminder_on, reminder_freq, staff, last_contacted)
  values (uid, 'Riya Meena', '98765 43210', 'riya.meena@email.com', '12, Lake View Road, Chennai', 'Interested', current_date + 1, '10:30', true, 'Once', 'Priya S', current_date - 2)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values
    (cid, 'PRD101', 1, 'High', 'Interested'), (cid, 'PRD205', 1, 'Medium', 'Product Explained');
  insert into public.notes (client_id, body, author) values
    (cid, 'Client asked about pricing and installation charges.', 'Priya S'),
    (cid, 'Requested brochure for the RO purifier range.', 'Priya S');
  insert into public.activities (client_id, label, type, author) values
    (cid, 'Client added', 'add', 'Admin'),
    (cid, 'Product PRD205 added to interests', 'prod', 'Admin'),
    (cid, 'Call completed — discussed pricing', 'call', 'Priya S'),
    (cid, 'Reminder sent for demo call', 'rem', 'Priya S');

  -- Sangeetha A
  insert into public.clients (user_id, name, phone, status, followup_date, followup_time, reminder_on, reminder_freq, staff, last_contacted, email)
  values (uid, 'Sangeetha A', '91234 56789', 'Follow-up Pending', current_date, '11:00', true, 'Daily', 'Arjun D', current_date - 1, 'sangeetha.a@email.com')
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD101', 1, 'Medium', 'Contacted');
  insert into public.notes (client_id, body, author) values (cid, 'Call again — was busy, asked to ring after 11 AM.', 'Arjun D');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Follow-up created for today', 'fu', 'Arjun D');

  -- Priya P
  insert into public.clients (user_id, name, phone, status, followup_date, followup_time, reminder_on, staff, last_contacted, address)
  values (uid, 'Priya P', '93456 78901', 'Waiting for Response', current_date + 2, '16:00', false, 'Priya S', current_date - 3, 'Plot 4, Anna Nagar, Chennai')
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values
    (cid, 'PRD205', 1, 'High', 'Product Explained'), (cid, 'PRD301', 2, 'Medium', 'Interested');
  insert into public.notes (client_id, body, author) values (cid, 'Sent quotation on WhatsApp, awaiting confirmation.', 'Priya S');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Status changed to Waiting for Response', 'status', 'Priya S');

  -- Anu Lakshmi
  insert into public.clients (user_id, name, phone, email, status, followup_date, followup_time, reminder_on, staff, last_contacted)
  values (uid, 'Anu Lakshmi', '90876 54321', 'anu.lakshmi@email.com', 'Contacted', current_date + 3, '14:30', true, 'Arjun D', current_date)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD101', 1, 'High', 'Contacted');
  insert into public.notes (client_id, body, author) values (cid, 'Spoke this morning — wants a home demo next week.', 'Arjun D');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Call completed', 'call', 'Arjun D');

  -- Deepa R
  insert into public.clients (user_id, name, phone, status, reminder_on, staff, last_contacted)
  values (uid, 'Deepa R', '90123 45678', 'Completed', false, 'Priya S', current_date - 6)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD302', 1, 'High', 'Completed');
  insert into public.notes (client_id, body, author) values (cid, 'Purchase completed. Installation booked for the 2nd.', 'Priya S');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Status changed to Completed', 'status', 'Priya S');

  -- Kavya N
  insert into public.clients (user_id, name, phone, status, followup_date, followup_time, reminder_on, staff)
  values (uid, 'Kavya N', '98987 65432', 'New Lead', current_date, '15:00', true, 'Arjun D')
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD205', 1, 'Medium', 'New Lead');
  insert into public.notes (client_id, body, author) values (cid, 'Walk-in enquiry from showroom, asked for callback today.', 'Arjun D');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Arjun D');

  -- Vikram J
  insert into public.clients (user_id, name, phone, email, address, status, followup_date, followup_time, reminder_on, reminder_freq, staff, last_contacted)
  values (uid, 'Vikram J', '97654 32109', 'vikram.j@email.com', '8, Besant Road, Madurai', 'Payment Pending', current_date + 4, '13:00', true, 'Weekly', 'Priya S', current_date - 1)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values
    (cid, 'PRD101', 1, 'High', 'Payment Pending'), (cid, 'PRD205', 1, 'High', 'Product Explained');
  insert into public.notes (client_id, body, author) values (cid, 'Advance received. Balance payment expected Thursday.', 'Priya S');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Status changed to Payment Pending', 'status', 'Priya S');

  -- Neha R
  insert into public.clients (user_id, name, phone, status, followup_date, followup_time, reminder_on, staff, last_contacted)
  values (uid, 'Neha R', '91234 98765', 'Product Explained', current_date + 5, '11:30', false, 'Arjun D', current_date - 2)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD301', 1, 'Medium', 'Product Explained');
  insert into public.notes (client_id, body, author) values (cid, 'Explained AC tonnage options; comparing with a local dealer.', 'Arjun D');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Call completed — product explained', 'call', 'Arjun D');

  -- Manish K
  insert into public.clients (user_id, name, phone, status, reminder_on, staff, last_contacted)
  values (uid, 'Manish K', '90000 11122', 'Completed', false, 'Arjun D', current_date - 9)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD205', 1, 'High', 'Completed');
  insert into public.notes (client_id, body, author) values (cid, 'Heater installed. Very happy, may refer neighbours.', 'Arjun D');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Status changed to Completed', 'status', 'Arjun D');

  -- Arjun S
  insert into public.clients (user_id, name, phone, status, followup_date, followup_time, reminder_on, reminder_freq, staff, last_contacted)
  values (uid, 'Arjun S', '98712 34567', 'Follow-up Pending', current_date - 1, '15:00', true, 'Daily', 'Priya S', current_date - 4)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values
    (cid, 'PRD101', 1, 'Medium', 'Contacted'), (cid, 'PRD302', 1, 'Low', 'Interested');
  insert into public.notes (client_id, body, author) values (cid, 'Missed yesterday''s call — retry today before 3 PM.', 'Priya S');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Follow-up missed', 'rem', 'System');

  -- Lakshmi Devi
  insert into public.clients (user_id, name, phone, address, status, followup_date, followup_time, reminder_on, staff, last_contacted)
  values (uid, 'Lakshmi Devi', '98450 22331', '22, Gandhi Street, Coimbatore', 'Interested', current_date + 2, '10:00', true, 'Arjun D', current_date - 1)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD410', 1, 'High', 'Interested');
  insert into public.notes (client_id, body, author) values (cid, 'Very keen on the softener; wants hardness test first.', 'Arjun D');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Call completed', 'call', 'Arjun D');

  -- Rahul T
  insert into public.clients (user_id, name, phone, status, reminder_on, staff, last_contacted)
  values (uid, 'Rahul T', '97900 88776', 'Not Interested', false, 'Priya S', current_date - 5)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD301', 1, 'Low', 'Not Interested');
  insert into public.notes (client_id, body, author) values (cid, 'Already purchased elsewhere. Marked not interested.', 'Priya S');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Status changed to Not Interested', 'status', 'Priya S');

  -- Divya S
  insert into public.clients (user_id, name, phone, email, status, followup_date, followup_time, reminder_on, staff, last_contacted)
  values (uid, 'Divya S', '96543 21098', 'divya.s@email.com', 'Waiting for Response', current_date + 6, '17:00', false, 'Arjun D', current_date - 2)
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values
    (cid, 'PRD410', 2, 'Medium', 'Product Explained'), (cid, 'PRD205', 1, 'Low', 'Interested');
  insert into public.notes (client_id, body, author) values (cid, 'Shared installation video; will confirm by weekend.', 'Arjun D');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin'), (cid, 'Reminder sent', 'rem', 'Arjun D');

  -- Karthik B
  insert into public.clients (user_id, name, phone, status, followup_date, followup_time, reminder_on, staff)
  values (uid, 'Karthik B', '95012 34987', 'New Lead', current_date + 1, '09:30', true, 'Priya S')
  returning id into cid;
  insert into public.client_products (client_id, product_id, qty, interest, status) values (cid, 'PRD302', 1, 'Medium', 'New Lead');
  insert into public.activities (client_id, label, type, author) values (cid, 'Client added', 'add', 'Admin');
end $$;
