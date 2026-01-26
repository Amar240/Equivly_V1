-- Migration: Add full_name and user_type to waitlist table

ALTER TABLE general_waitlist 
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS user_type TEXT,
ADD COLUMN IF NOT EXISTS partner_roles text[] DEFAULT NULL,
ADD COLUMN IF NOT EXISTS instagram_handle text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS tiktok_handle text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS linkedin_handle text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS school text DEFAULT NULL;

