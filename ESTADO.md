# Estado de ENCUENTRA+

## Implementado
| Módulo | Dónde |
|---|---|
| Página principal | `pages/Tienda.tsx` |
| Registro, ingreso, recuperar contraseña | `pages/Cuenta.tsx` |
| Perfiles de comprador, vendedor y negocio | `pages/Cuenta.tsx` |
| Catálogo y filtros | `pages/Tienda.tsx` |
| Comparador de precios | `pages/Tienda.tsx` |
| Historial de precios y alertas | `pages/Producto.tsx`, SQL |
| Publicar, editar, eliminar, stock y fotos | `pages/MisProductos.tsx` |
| Publicaciones, consultas, comentarios, respuestas | `pages/Muro.tsx` |
| Chat privado en vivo | `pages/Chat.tsx` |
| Tiendas con logo | `pages/Tiendas.tsx` |
| Pedidos con notificaciones (sin pagos) | `pages/Pedidos.tsx`, SQL |
| Notificaciones con contador, favoritos, listas, alertas | `pages/Personal.tsx` |
| Admin: estadísticas, usuarios, productos, publicaciones, reportes, campañas, actividad | `pages/Admin.tsx` |

## Pendiente o limitado
- Sin paginación: las listas muestran los registros más recientes (entre 30 y 200).
- No se pueden editar publicaciones ni comentarios (solo eliminar).
- No se puede reportar comentarios ni perfiles desde la web.
- Sin eliminación de cuenta desde la web.
- Al reemplazar o borrar un producto, la foto anterior queda guardada en Supabase.
- El comparador agrupa por nombre idéntico ("Arroz 5 kg" y "Arroz 5kg" salen separados).
- Faltan términos de uso y política de privacidad.
- Falta contrastar con el documento de requisitos (no fue recibido).

## Probado
- **Base de datos** (PostgreSQL 16 local, sistema de usuarios imitado): migraciones 001 y 002; nadie se vuelve
  administrador; el comprador no publica productos; nadie edita productos ajenos; historial y alertas; el
  administrador no lee chats ajenos; ocultar y suspender.
- **Rutas** (21 casos en Chromium, con React real y sustitutos de prueba de Supabase y del enrutador):
  todas las páginas cargan sin errores; visitantes y usuarios normales no entran al panel.

## No probado
- `npm install` y `npm run build` (sin acceso a paquetes en el entorno de desarrollo).
- Conexión real con Supabase, envío de correos, subida de fotos, mensajes en vivo (migración 003).
- Envío de formularios desde la web.
- Publicación en GitHub y Netlify. **No hay enlace público todavía.**
