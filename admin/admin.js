/**
 * admin/admin.js — Módulo compartido de administración.
 *
 * Provee autenticación de admin, utilidades de formato,
 * subida de imágenes y gestión de la sesión.
 */
import { db } from '../supabase.js';

/* ── Utilidades DOM y formato ───────────────────────────── */

/** Selecciona un elemento del DOM. */
export const $ = (selector, root = document) => root.querySelector(selector);

/** Formatea un valor numérico como moneda COP. */
export const money = (value) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value || 0);

/** Escapa caracteres HTML para prevenir XSS. */
export const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])
  );

/* ── Autenticación ──────────────────────────────────────── */

/**
 * Verifica que el usuario autenticado tenga rol de administrador.
 * Redirige a login.html si no hay sesión o si el rol no es 'admin'.
 * @returns {Object|null} Cliente Supabase si es admin, null si redirige.
 */
export async function requireAdmin() {
  const client = db();
  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user) return location.replace('login.html');

  const { data: profile, error } = await client
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .maybeSingle();

  if (error || profile?.rol !== 'admin') {
    await client.auth.signOut();
    location.replace('login.html?error=sin-permiso');
    return null;
  }

  return client;
}

/** Enlaza el botón de cerrar sesión al flujo de sign-out. */
export function bindLogout(client) {
  $('#logout')?.addEventListener('click', async () => {
    await client.auth.signOut();
    location.replace('login.html');
  });
}

/* ── Almacenamiento ─────────────────────────────────────── */

/**
 * Sube una imagen al bucket 'productos' de Supabase Storage.
 * @param {Object} client — Instancia del cliente Supabase.
 * @param {File} file — Archivo de imagen a subir.
 * @returns {string|null} URL pública de la imagen o null.
 */
export async function uploadImage(client, file) {
  if (!file) return null;
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecciona un archivo de imagen válido.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('La imagen no puede superar 5 MB.');
  }

  const extension = file.name.split('.').pop().toLowerCase();
  const path = `${crypto.randomUUID()}.${extension}`;

  const { error } = await client.storage
    .from('productos')
    .upload(path, file, { cacheControl: '31536000', upsert: false });

  if (error) throw error;

  return client.storage.from('productos').getPublicUrl(path).data.publicUrl;
}

/* ── Notificaciones ─────────────────────────────────────── */

/** Muestra un mensaje de estado en el elemento #notice. */
export function message(text, type = 'ok') {
  const target = $('#notice');
  if (target) {
    target.textContent = text;
    target.className = `notice ${type}`;
  }
}
