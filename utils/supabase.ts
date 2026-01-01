
import { createClient } from '@supabase/supabase-js';

/**
 * DATABASE CONFIGURATION
 * Obtain your Supabase URL and Anon Key from your project settings at https://supabase.com
 */
const supabaseUrl = 'YOUR_SUPABASE_PROJECT_URL_HERE';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY_HERE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
