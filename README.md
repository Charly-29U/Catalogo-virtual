# Catálogo Virtual

Catálogo de productos en línea con panel de administración, carrito de compras y pedidos por WhatsApp.

## Stack tecnológico

- **Frontend:** HTML, CSS, JavaScript (vanilla — sin frameworks)
- **Backend:** Supabase (PostgreSQL + Auth + Storage)
- **Deploy:** Vercel (sitio estático + serverless functions)
- **Control de versiones:** Git + GitHub

## Estructura del proyecto

```
/
├── admin/              # Panel de administración (protegido por auth)
│   ├── admin.css       # Estilos del admin
│   ├── admin.js        # Módulo compartido (auth, utilidades)
│   ├── producto-form.js# Formulario crear/editar producto
│   ├── login.html      # Inicio de sesión
│   ├── dashboard.html  # Resumen del negocio
│   ├── productos.html  # Gestión de inventario
│   ├── categorias.html # Gestión de categorías
│   ├── configuracion.html # Configuración del negocio
│   ├── agregar.html    # Nuevo producto
│   └── editar.html     # Editar producto existente
├── api/                # Funciones serverless (Vercel)
│   └── config.js       # Entrega credenciales públicas de Supabase
├── assets/             # Recursos estáticos (imágenes, íconos)
│   └── producto.svg    # Imagen placeholder de producto
├── config/             # Configuración de infraestructura
│   └── supabase.sql    # Esquema de la base de datos
├── css/                # Hojas de estilo
│   └── catalogo.css    # Estilos del catálogo público
├── js/                 # Módulos JavaScript
│   ├── catalogo.js     # Lógica del catálogo (carrito, productos)
│   └── supabase.js     # Cliente compartido de Supabase
├── pages/              # (Reservado para futuras páginas)
├── index.html          # Página principal — listado de productos
├── carrito.html        # Carrito de compras
├── categorias.html     # Explorador de categorías
├── contacto.html       # Página de contacto
├── producto.html       # Detalle de producto
├── vercel.json         # Configuración de Vercel (rutas, headers, cache)
├── .env.example        # Plantilla de variables de entorno
└── .gitignore          # Archivos excluidos del repositorio
```

## Requisitos previos

1. Cuenta en [Supabase](https://supabase.com)
2. Cuenta en [Vercel](https://vercel.com)
3. Repositorio en [GitHub](https://github.com)

## Configuración inicial

### 1. Base de datos (Supabase)

1. Crear un proyecto en Supabase.
2. Ir a **SQL Editor** y ejecutar el contenido de `config/supabase.sql`.
3. Crear un usuario en **Authentication > Users**.
4. Asignar el rol de admin ejecutando en SQL Editor:
   ```sql
   INSERT INTO perfiles(id, rol) VALUES ('UUID_DEL_USUARIO', 'admin')
   ON CONFLICT (id) DO UPDATE SET rol = 'admin';
   ```

### 2. Variables de entorno (Vercel)

En **Vercel > Project Settings > Environment Variables**, agregar:

| Variable             | Valor                                    |
|----------------------|------------------------------------------|
| `SUPABASE_URL`       | `https://tu-proyecto.supabase.co`        |
| `SUPABASE_ANON_KEY`  | Tu clave pública (anon key) de Supabase  |

> ⚠️ Nunca usar la clave `service_role` en el frontend.

### 3. Despliegue

```bash
# Conectar el repositorio en Vercel y hacer push:
git push origin main
```

Vercel despliega automáticamente con cada push a `main`.

## Desarrollo local

Para desarrollo local con Vercel CLI:

```bash
npx vercel dev
```

Esto levanta el servidor con las funciones serverless funcionando localmente.

## Seguridad

- Las credenciales **nunca** se escriben en el código fuente.
- Las variables de entorno se configuran exclusivamente en Vercel.
- El archivo `.env` está excluido del repositorio (`.gitignore`).
- El panel admin requiere autenticación y rol `admin`.
- Los headers de seguridad están configurados en `vercel.json`.
- Supabase RLS (Row Level Security) protege todas las tablas.

## Licencia

Proyecto privado — todos los derechos reservados.
