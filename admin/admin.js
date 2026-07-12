import { db } from '../supabase.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const money = value => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value || 0);
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export async function requireAdmin() {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return location.replace('login.html');
  const { data: profile, error } = await client.from('perfiles').select('rol').eq('id', user.id).maybeSingle();
  if (error || profile?.rol !== 'admin') {
    await client.auth.signOut();
    location.replace('login.html?error=sin-permiso');
    return null;
  }
  return client;
}

export function bindLogout(client) {
  $('#logout')?.addEventListener('click', async () => { await client.auth.signOut(); location.replace('login.html'); });
}

export async function uploadImage(client, file) {
  if (!file) return null;
  if (!file.type.startsWith('image/')) throw new Error('Selecciona un archivo de imagen válido.');
  if (file.size > 5 * 1024 * 1024) throw new Error('La imagen no puede superar 5 MB.');
  const extension = file.name.split('.').pop().toLowerCase();
  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await client.storage.from('productos').upload(path, file, { cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return client.storage.from('productos').getPublicUrl(path).data.publicUrl;
}

export function message(text, type = 'ok') {
  const target = $('#notice');
  if (target) { target.textContent = text; target.className = `notice ${type}`; }
}
