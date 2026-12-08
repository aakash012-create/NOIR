import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseAuthEnabled = Boolean(supabaseUrl && supabaseAnonKey);

const supabase = supabaseAuthEnabled
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false
      }
    })
  : null;

export async function sendEmailOtp(email, name, shouldCreateUser) {
  if (!supabase) throw new Error("Email code sign-in is not configured.");

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser,
      ...(name ? { data: { name } } : {})
    }
  });

  if (error) throw error;
}

export async function verifyEmailOtp(email, token) {
  if (!supabase) throw new Error("Email code sign-in is not configured.");

  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email"
  });

  if (error) throw error;
  if (!data.session?.access_token) throw new Error("The verification did not create a session.");
  return data.session.access_token;
}
