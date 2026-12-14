import { createClient } from '@supabase/supabase-js';

// Public project URL & Publishable Key (strictly browser-safe; protected by Postgres RLS)
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://iedplsjyawewncjvcxvp.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_MC8lvu0uRVC0ZX5V8o3KFQ_Zy67bGwP';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
