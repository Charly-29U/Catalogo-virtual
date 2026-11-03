/**
 * catalogo.js — Módulo principal del catálogo público.
 *
 * Gestiona la carga de productos y categorías desde Supabase,
 * el carrito de compras (persistido en localStorage) y la
 * generación de tarjetas de producto.
 */
import { db } from '../supabase.js';

/* ── Utilidades ─────────────────────────────────────────── */

const $ = (selector) => document.querySelector(selector);

const fmt = (value) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value || 0);

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])
  );

/* ── Estado del carrito ─────────────────────────────────── */

let items = [];
let cart = JSON.parse(localStorage.getItem('catalogo-cart') || '[]');

/** Persiste el carrito en localStorage y actualiza los badges del UI. */
export function sync() {
  localStorage.setItem('catalogo-cart', JSON.stringify(cart));
  document
    .querySelectorAll('[data-cart-count]')
    .forEach((el) => (el.textContent = cart.reduce((acc, item) => acc + item.cantidad, 0)));
}

/** Agrega un producto al carrito (respetando stock máximo). */
export function add(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.cantidad = Math.min(existing.cantidad + 1, product.stock);
  } else {
    cart.push({ ...product, cantidad: 1 });
  }
  sync();
}

/** Actualiza los badges del contador del carrito en el header. */
export function nav() {
  document
    .querySelectorAll('[data-cart-count]')
    .forEach((el) => (el.textContent = cart.reduce((acc, item) => acc + item.cantidad, 0)));
}

/* ── Datos ──────────────────────────────────────────────── */

/**
 * Carga productos activos y categorías desde Supabase.
 * @returns {{ categorias: Array, productos: Array }}
 */
export async function load() {
  const client = db();
  const [{ data: productos, error }, { data: categorias }] = await Promise.all([
    client
      .from('productos')
      .select('*,categorias(nombre)')
      .eq('activo', true)
      .order('fecha_creacion', { ascending: false }),
    client.from('categorias').select('*').order('nombre'),
  ]);
  if (error) throw error;
  items = productos || [];
  return { categorias: categorias || [], productos: items };
}

/* ── Renderizado ────────────────────────────────────────── */

/** Genera el HTML de una tarjeta de producto para la cuadrícula. */
export function card(product) {
  return `<article class="product">
  <img loading="lazy" src="${esc(product.imagen || 'assets/producto.svg')}" alt="${esc(product.nombre)}">
  <div class="product-body">
    <small>${esc(product.categorias?.nombre || 'Sin categoría')}</small>
    <h3>${esc(product.nombre)}</h3>
    <p>${esc(product.descripcion).slice(0, 80)}</p>
    <span class="price">${fmt(product.precio)}</span>
    <small class="stock-info">${product.stock ? 'Disponible' : 'AGOTADO'}</small>
    <div class="product-actions">
      <a class="btn alt" href="producto.html?id=${product.id}">Ver más</a>
      <button class="btn" data-add="${product.id}" ${product.stock ? '' : 'disabled'}>Agregar</button>
    </div>
  </div>
</article>`;
}

/* ── Operaciones del carrito ────────────────────────────── */

/** Devuelve una copia del carrito actual. */
export function getCart() {
  return cart;
}

/** Incrementa/decrementa la cantidad de un producto en el carrito. */
export function mutate(id, delta) {
  const item = cart.find((x) => x.id === id);
  if (item) {
    item.cantidad = Math.max(0, Math.min(item.stock, item.cantidad + delta));
  }
  cart = cart.filter((x) => x.cantidad);
  sync();
}

/** Vacía completamente el carrito. */
export function clear() {
  cart = [];
  sync();
}
