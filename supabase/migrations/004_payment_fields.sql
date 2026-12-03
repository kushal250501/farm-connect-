-- farm-connect migration 004: Payment metadata fields for simulated and provider payments
-- Run this once in the Supabase SQL Editor if you want persistent columns for payment details.
-- Safe to re-run (idempotent).

alter table orders add column if not exists payment_status text check (
  payment_status in ('pending', 'paid', 'failed', 'refunded')
);

alter table orders add column if not exists payment_method text;

alter table orders add column if not exists payment_reference text;

alter table orders add column if not exists paid_at timestamptz;
