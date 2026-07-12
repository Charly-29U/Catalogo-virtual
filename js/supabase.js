/**
 * js/supabase.js — Cliente compartido de Supabase.
 *
 * Obtiene las credenciales públicas (URL y anon key) desde la ruta
 * serverless /api/config que expone las variables de entorno de Vercel.
 * Nunca contiene claves directamente en el código fuente.
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const response = await fetch('/api/config', { cache: 'no-store' });
if (!response.ok) {
  throw new Error('No se pudo cargar la configuración de Supabase.');
}

const config = await response.json();
if (!config.url || !config.anonKey) {
  throw new Error('La configuración de Supabase está incompleta.');
}

/** Instancia singleton del cliente Supabase. */
export const supabase = createClient(config.url, config.anonKey);

/** Devuelve la instancia del cliente Supabase. */
export function db() {
  return supabase;
}
