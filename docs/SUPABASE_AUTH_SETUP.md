# Activar Auth, perfiles y favoritos en Supabase

La web y los formularios están preparados, pero la migración no se ha aplicado al proyecto remoto. No se ejecutó `db push` ni se modificó Supabase.

## 1. Comprobar el esquema antes de aplicarlo

En Supabase Dashboard, abre **SQL Editor** y ejecuta primero esta consulta de solo lectura:

```sql
select
  to_regclass('public.profiles') as profiles,
  to_regclass('public.favorites') as favorites,
  to_regclass('public.destination_registry') as destination_registry;

select schemaname, tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'favorites', 'destination_registry')
order by tablename, policyname;

select event_object_schema, event_object_table, trigger_name
from information_schema.triggers
where (event_object_schema = 'public' and event_object_table in ('profiles', 'favorites', 'destination_registry'))
   or (event_object_schema = 'auth' and event_object_table = 'users')
order by event_object_schema, event_object_table, trigger_name;
```

Si no existe ninguna de las tres tablas ni los triggers/políticas de esta migración, abre [`supabase/migrations/20261203160000_create_profiles_favorites.sql`](../supabase/migrations/20261203160000_create_profiles_favorites.sql), copia su contenido completo en una nueva pestaña del SQL Editor y ejecútalo una vez. Si existe alguna tabla u objeto, detente y compara el esquema antes de ejecutar: no ejecutes la migración completa sobre una instalación parcial o una estructura existente.

La migración registra los cinco IDs reales (`francia`, `kioto`, `dolomitas`, `marrakech`, `amalfi`), activa RLS, limita los perfiles y favoritos a su usuario, crea el perfil desde Auth y sincroniza el email. Los nombres, fotos y textos del catálogo siguen viviendo en la web.

## 2. Configurar correo y enlaces de Auth

En **Authentication → URL Configuration**:

- Configura **Site URL** con el dominio publicado de RUMBO.
- Añade a **Redirect URLs** las rutas completas `mi-cuenta.html` y `nueva-contrasena.html`, tanto en producción como en local (`http://localhost:5173/...`). Supabase solo permite redirigir a URLs incluidas en esa lista.
- En **Authentication → Providers → Email**, decide si exigir confirmación de correo. El registro muestra una confirmación si Supabase no entrega sesión hasta verificar el email.

Supabase Auth envía los correos de confirmación y recuperación. En producción, configura un proveedor SMTP propio en **Authentication → SMTP Settings** para que la entrega sea fiable.

## 3. Arrancar y probar

El proyecto usa HTML, CSS, JavaScript nativo, Vite y `@supabase/supabase-js`:

```sh
npm run dev
```

Prueba registro y confirmación de correo, inicio/cierre de sesión, recuperación y cambio de contraseña, edición del perfil y favoritos desde fichas, mapa y página Favoritos. Usa dos cuentas para verificar que cada una solo ve sus propios favoritos.

`VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` son valores públicos de cliente y se inyectan en el frontend. No pongas nunca `service_role`, claves secretas ni contraseñas en una variable `VITE_*`. `.env.local` está ignorado por Git.

## 4. Historial de migraciones

Si aplicas el SQL desde SQL Editor, el esquema se crea pero la tabla de historial de Supabase CLI no registra automáticamente ese archivo local. Tras autenticar y vincular la CLI, compara el historial con `supabase migration list --remote`. Solo si confirmas que la migración ya está aplicada íntegramente, marca su versión `20261203160000` como aplicada con `supabase migration repair 20261203160000 --status applied --remote`; este comando ajusta el historial, no vuelve a ejecutar el SQL. Consulta la [guía oficial de migraciones](https://supabase.com/docs/guides/deployment/database-migrations).

