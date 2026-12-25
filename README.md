# ENCUENTRA+

Mercado y comparador de precios para Sullana. React, TypeScript, Vite, Tailwind y Supabase.

## 1. Crear la base de datos (Supabase)
1. Crea un proyecto en https://supabase.com.
2. En **SQL Editor**, ejecuta en orden los tres archivos de `supabase/migrations/` (uno por uno).
3. En **Project Settings → API** copia la *Project URL* y la clave pública (*anon* o *publishable*).
   **Nunca** uses la clave `service_role` o `secret` en esta web.

## 2. Subir el código (GitHub)
Es más fácil desde una computadora.
1. Descomprime el ZIP.
2. En https://github.com crea un repositorio **vacío** (sin README).
3. Con [GitHub Desktop](https://desktop.github.com): *File → Add local repository* → elige la carpeta
   `encuentra-plus` → *create a repository* → *Commit to main* → *Publish repository*.

O con Git, dentro de la carpeta:
```bash
git init
git add .
git commit -m "Primera version"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/encuentra-plus.git
git push -u origin main
```
Comprueba en la pestaña **Actions** que *Compilar* termine en verde. Si falla, copia el mensaje de error.

## 3. Publicar (Netlify)
1. **Add new site → Import an existing project** y elige el repositorio.
2. En **Environment variables** agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. Publica. La configuración ya está en `netlify.toml`.
4. En Supabase, **Authentication → URL Configuration**: pon la dirección de Netlify en *Site URL*
   y agrega `https://TU-SITIO.netlify.app/**` en *Redirect URLs*.

## 4. Crear tu administrador
Regístrate en la web y luego ejecuta en el SQL Editor, con tu correo:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'TU_CORREO';
```

## En tu computadora
Copia `.env.example` como `.env.local`, completa los valores y ejecuta `npm install` y `npm run dev`.

## Costos (revisados en diciembre de 2026; confirma antes de registrarte)
- **Netlify Free:** $0, 300 créditos al mes. Cada publicación en producción gasta 15 y el tráfico también
  consume. Si se agotan, hay que esperar al siguiente ciclo o pagar. No publiques cambios a cada rato.
- **Supabase Free:** $0, unos 500 MB de base de datos y 1 GB de fotos. El proyecto se **pausa tras una semana
  sin actividad** y se reactiva desde su panel.
- **GitHub:** un repositorio gratuito basta.
- Cuestan dinero: un dominio propio, los planes de pago de cualquiera de estos servicios y algunos
  proveedores de correo. No actives ninguno sin revisar el precio.

## Pruebas
`supabase/tests/` tiene las pruebas de permisos. Son solo para un PostgreSQL local vacío:
**no las ejecutes en tu proyecto de Supabase**.

## Antes de abrir al público
- El correo incluido en Supabase tiene un límite de envíos muy bajo: configura un SMTP propio.
- Publica términos de uso y una política de privacidad.
- Prueba cada pantalla con una cuenta de comprador, una de vendedor y la de administrador.
