-- Where the website's waitlist is kept. Run once in the Supabase SQL editor.
create table if not exists public.waitlist (
  email text primary key check (char_length(email) <= 254),
  created_at timestamptz not null default now()
);

-- No policies: only the server's secret key can read or write it, never the public key.
alter table public.waitlist enable row level security;
