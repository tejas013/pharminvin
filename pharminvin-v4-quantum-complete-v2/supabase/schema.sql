-- ============================================================================
-- PHARMINVIN QUANTUM OS v4.0 — Autonomous Pharmacy Inventory & Supply Chain OS
-- Supabase PostgreSQL Production Schema (Pure Pharmacy Store Operations)
-- ============================================================================

create extension if not exists "uuid-ossp";

-- 1. Pharmacy Operator Profiles
create table if not exists public.operator_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('owner', 'manager', 'pharmacist')) default 'pharmacist',
  store_name text default 'Pharminvin Flagship Hub — Navi Mumbai',
  drug_license_no text,
  created_at timestamptz default now()
);

-- 2. IoT Thermal Storage Zones
create table if not exists public.storage_zones (
  id text primary key,
  name text not null,
  code text not null,
  min_temp numeric not null,
  max_temp numeric not null,
  current_temp numeric not null,
  humidity numeric not null,
  max_humidity numeric not null default 60,
  status text not null check (status in ('optimal', 'warning', 'breach')) default 'optimal',
  breach_reason text,
  updated_at timestamptz default now()
);

-- 3. Inventory Batches (3D Drawer Coordinates + Loose Strip Ledger + Schedule H1 + GS1 Shield)
create table if not exists public.inventory_batches (
  id text primary key,
  batch_id text unique not null,
  name text not null,
  salt_composition text not null,
  manufacturer text not null,
  category text not null,
  schedule_class text not null check (schedule_class in ('OTC', 'Sch-H', 'Sch-H1', 'Sch-X')) default 'Sch-H',
  drawer_code text not null,
  rack_zone text not null,
  manufacture_date date not null,
  expiry_date date not null,
  sealed_strips integer not null check (sealed_strips >= 0),
  loose_tablets integer not null default 0 check (loose_tablets >= 0),
  tablets_per_strip integer not null default 10,
  reorder_point integer not null default 80,
  unit_price numeric not null,
  margin_percent numeric not null default 20,
  bioequivalent_alt text,
  alt_margin_uplift numeric default 0,
  gs1_hash text not null,
  gs1_verified boolean default true,
  shelf_zone_id text not null references public.storage_zones(id),
  shelf_zone_label text not null,
  status text not null check (status in ('active', 'quarantined', 'recalled', 'swapped', 'depleted')) default 'active',
  velocity text not null check (velocity in ('fast', 'medium', 'slow')) default 'medium',
  created_at timestamptz default now()
);

-- 4. Hyperlocal B2B Expiry-Rescue Swap Listings
create table if not exists public.expiry_swap_offers (
  id text primary key,
  batch_id text not null,
  medicine_name text not null,
  salt_composition text not null,
  days_to_expiry integer not null,
  units_available integer not null,
  original_value numeric not null,
  recovery_value numeric not null,
  recovery_percent numeric not null,
  matched_partner text not null,
  partner_city text not null,
  distance_km numeric not null,
  partner_daily_demand integer not null,
  status text not null check (status in ('Matched', 'Swap Dispatched', 'Value Recovered')) default 'Matched',
  created_at timestamptz default now()
);

-- 5. Independent Distributors & Procurement Orders
create table if not exists public.suppliers (
  id text primary key,
  name text not null,
  city text not null,
  distance_km numeric not null,
  est_delivery_hours numeric not null,
  unit_price_multiplier numeric not null,
  ai_trust_score numeric not null,
  cold_chain_certified boolean default true,
  specialties text[] not null default '{}',
  active_contracts integer default 1
);

create table if not exists public.restock_orders (
  id text primary key,
  order_code text unique not null,
  supplier_id text not null references public.suppliers(id),
  supplier_name text not null,
  items jsonb not null default '[]'::jsonb,
  total_cost numeric not null,
  status text not null check (status in ('Submitted', 'Dispatched', 'Cold-Chain Transit', 'Delivered')) default 'Submitted',
  eta_hours numeric not null,
  created_at timestamptz default now()
);

alter table public.storage_zones enable row level security;
alter table public.inventory_batches enable row level security;
alter table public.expiry_swap_offers enable row level security;
alter table public.suppliers enable row level security;
alter table public.restock_orders enable row level security;

create policy "Open demo access storage_zones" on public.storage_zones for all using (true) with check (true);
create policy "Open demo access inventory_batches" on public.inventory_batches for all using (true) with check (true);
create policy "Open demo access expiry_swap_offers" on public.expiry_swap_offers for all using (true) with check (true);
create policy "Open demo access suppliers" on public.suppliers for all using (true) with check (true);
create policy "Open demo access restock_orders" on public.restock_orders for all using (true) with check (true);
