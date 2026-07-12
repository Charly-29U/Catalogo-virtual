/**
 * Delivers the public Supabase runtime configuration to the static frontend.
 * Configure the values in Vercel; do not add a .env file to source control.
 */
export default function handler(request, response) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return response.status(503).json({ error: 'Supabase no está configurado.' });
  }
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  return response.status(200).json({ url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY });
}
