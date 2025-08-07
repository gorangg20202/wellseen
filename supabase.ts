import { createClient } from '@supabase/supabase-js';

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  throw new Error(
    "SUPABASE_URL and SUPABASE_KEY must be set. Please add them to your environment variables.",
  );
}

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Test connection
export async function testSupabaseConnection() {
  try {
    const { data, error } = await supabase.from('users').select('count').limit(1);
    if (error) {
      console.log('Supabase connection test - table may not exist yet:', error.message);
    } else {
      console.log('Supabase connection successful');
    }
    return !error;
  } catch (err) {
    console.error('Supabase connection failed:', err);
    return false;
  }
}