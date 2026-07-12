/**
 * admin/producto-form.js — Formulario de creación/edición de productos.
 *
 * Reutilizado por agregar.html y editar.html. Si existe un parámetro
 * ?id= en la URL, opera en modo edición; de lo contrario, crea nuevo.
 */
import { $, requireAdmin, uploadImage, message, bindLogout } from './admin.js';

const id = new URLSearchParams(location.search).get('id');
const client = await requireAdmin();

if (client) {
  bindLogout(client);

  /* ── Cargar categorías ─────────────────────────────────── */
  const categorySelect = $('#categoria_id');
  const { data: categories, error: categoryError } = await client
    .from('categorias')
    .select('*')
    .order('nombre');

  if (categoryError) message(categoryError.message, 'error');

  categorySelect.innerHTML =
    '<option value="">Sin categoría</option>' +
    (categories || []).map((c) => `<option value="${c.id}">${c.nombre}</option>`).join('');

  /* ── Modo edición: rellenar formulario ─────────────────── */
  if (id) {
    const { data: product, error } = await client
      .from('productos')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      message(error.message, 'error');
    } else {
      $('#title').textContent = 'Editar producto';
      for (const key of ['nombre', 'descripcion', 'precio', 'stock', 'categoria_id']) {
        if ($('#' + key)) $('#' + key).value = product[key] ?? '';
      }
      $('#activo').checked = product.activo;
      $('#destacado').checked = product.destacado;
      if (product.imagen) $('#preview').src = product.imagen;
    }
  }

  /* ── Vista previa de imagen ────────────────────────────── */
  $('#imagen').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) $('#preview').src = URL.createObjectURL(file);
  });

  /* ── Envío del formulario ──────────────────────────────── */
  $('#product-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = $('button[type="submit"]');
    submit.disabled = true;

    try {
      const image = await uploadImage(client, $('#imagen').files[0]);
      const payload = {
        nombre: $('#nombre').value.trim(),
        descripcion: $('#descripcion').value.trim(),
        precio: Number($('#precio').value),
        stock: Number($('#stock').value),
        categoria_id: $('#categoria_id').value || null,
        activo: $('#activo').checked,
        destacado: $('#destacado').checked,
        fecha_actualizacion: new Date().toISOString(),
      };
      if (image) payload.imagen = image;

      const query = id
        ? client.from('productos').update(payload).eq('id', id)
        : client.from('productos').insert(payload);

      const { error } = await query;
      if (error) throw error;

      location.replace('productos.html?success=guardado');
    } catch (error) {
      message(error.message, 'error');
      submit.disabled = false;
    }
  });
}
