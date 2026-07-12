/**
 * Shared Supabase client for public and administrative modules.
 * The public runtime values are supplied by Vercel's same-origin config route.
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const response = await fetch('/api/config', { cache: 'no-store' });
if (!response.ok) throw new Error('No se pudo cargar la configuración de Supabase.');
const config = await response.json();
if (!config.url || !config.anonKey) throw new Error('La configuración de Supabase está incompleta.');

export const supabase = createClient(config.url, config.anonKey);
export function db() { return supabase; }
