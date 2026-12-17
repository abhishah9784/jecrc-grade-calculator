import { createClient } from '@supabase/supabase-js';

export const ADMIN_EMAIL = 'abhishah9784@gmail.com';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://yuutztmxgjhtjveaumid.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_tXAKgQgcUKMh7xq64wfg3A_g_UPju_w';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export function isAdminEmail(email) {
  return typeof email === 'string' && email.trim().toLowerCase() === ADMIN_EMAIL;
}
