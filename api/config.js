/**
 * api/config.js — Ruta serverless de Vercel.
 *
 * Entrega la configuración pública de Supabase al frontend estático.
 * Las variables SUPABASE_URL y SUPABASE_ANON_KEY deben configurarse
 * en Vercel > Project Settings > Environment Variables.
 *
 * IMPORTANTE: No agregar archivos .env al control de versiones.
 */
export default function handler(request, response) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return response.status(503).json({
      error: 'Supabase no está configurado. Revisa las variables de entorno en Vercel.',
    });
  }

  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.setHeader('Content-Type', 'application/json');

  return response.status(200).json({
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
  });
}
