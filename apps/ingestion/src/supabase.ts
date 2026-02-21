/**
 * Creates service-role Supabase client.
 * Centralized.
 */
import { createClient } from '@supabase/supabase-js';

// Requires dotenv if running standalone
import * as dotenv from 'dotenv';
import path from 'path';

// Load from apps/ingestion/.env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});
