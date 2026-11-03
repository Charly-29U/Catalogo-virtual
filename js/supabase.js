/**
 * js/supabase.js — Cliente compartido de Supabase.
 *
 * Usa las credenciales desde config.js (cargado antes via <script>).
 * Fallback a /api/config para compatibilidad con Vercel.
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

let url, anonKey;

// Intentar obtener config desde window (config.js)
if (window.__SUPABASE_CONFIG__?.url && window.__SUPABASE_CONFIG__?.anonKey) {
  url = window.__SUPABASE_CONFIG__.url;
  anonKey = window.__SUPABASE_CONFIG__.anonKey;
} else {
  // Fallback: obtener desde API serverless (Vercel)
  const response = await fetch('/api/config', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('No se pudo cargar la configuración de Supabase.');
  }
  const config = await response.json();
  url = config.url;
  anonKey = config.anonKey;
}

if (!url || !anonKey) {
  throw new Error('La configuración de Supabase está incompleta.');
}

/** Instancia singleton del cliente Supabase. */
export const supabase = createClient(url, anonKey);

/** Devuelve la instancia del cliente Supabase. */
export function db() {
  return supabase;
}
