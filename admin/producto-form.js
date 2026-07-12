import { $, requireAdmin, uploadImage, message, bindLogout } from './admin.js';

const id = new URLSearchParams(location.search).get('id');
const client = await requireAdmin();
if (client) {
  bindLogout(client);
  const category = $('#categoria_id');
  const { data: categories, error: categoryError } = await client.from('categorias').select('*').order('nombre');
  if (categoryError) message(categoryError.message, 'error');
  category.innerHTML = '<option value="">Sin categoría</option>' + (categories || []).map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');

  if (id) {
    const { data: product, error } = await client.from('productos').select('*').eq('id', id).single();
    if (error) { message(error.message, 'error'); } else {
      $('#title').textContent = 'Editar producto';
      for (const key of ['nombre', 'descripcion', 'precio', 'stock', 'categoria_id']) if ($('#' + key)) $('#' + key).value = product[key] ?? '';
      $('#activo').checked = product.activo;
      $('#destacado').checked = product.destacado;
      if (product.imagen) $('#preview').src = product.imagen;
    }
  }

  $('#imagen').addEventListener('change', event => {
    const file = event.target.files[0];
    if (file) $('#preview').src = URL.createObjectURL(file);
  });
  $('#product-form').addEventListener('submit', async event => {
    event.preventDefault();
    const submit = $('button[type="submit"]'); submit.disabled = true;
    try {
      const image = await uploadImage(client, $('#imagen').files[0]);
      const payload = {
        nombre: $('#nombre').value.trim(), descripcion: $('#descripcion').value.trim(), precio: Number($('#precio').value), stock: Number($('#stock').value),
        categoria_id: $('#categoria_id').value || null, activo: $('#activo').checked, destacado: $('#destacado').checked,
        fecha_actualizacion: new Date().toISOString()
      };
      if (image) payload.imagen = image;
      const query = id ? client.from('productos').update(payload).eq('id', id) : client.from('productos').insert(payload);
      const { error } = await query;
      if (error) throw error;
      location.replace('productos.html?success=guardado');
    } catch (error) { message(error.message, 'error'); submit.disabled = false; }
  });
}
