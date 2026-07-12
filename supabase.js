/**
 * supabase.js — Puente de compatibilidad (raíz del proyecto).
 *
 * Re-exporta el cliente compartido desde js/supabase.js para que los
 * módulos que importan desde '../supabase.js' (ej. admin/) funcionen
 * correctamente sin cambiar las rutas de importación.
 */
export { supabase, db } from './js/supabase.js';
