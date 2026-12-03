# RUMBO

Sitio web multipágina de viajes construido con HTML, CSS y JavaScript nativo. Vite gestiona el desarrollo y la compilación; Supabase proporciona Auth, perfiles y favoritos.

## Desarrollo

```sh
npm install
npm run dev
```

Para compartir temporalmente en la red local: `npm run dev -- --host 0.0.0.0`.

## Compilación

```sh
npm run build
npm run preview
```

## Configuración de Supabase

Copia `.env.example` como `.env.local` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. No guardes claves `service_role` ni otros secretos en variables `VITE_*`.

Consulta [`docs/SUPABASE_AUTH_SETUP.md`](docs/SUPABASE_AUTH_SETUP.md) para migraciones, Auth y URLs de redirección.

## Estructura

- `*.html`: páginas de entrada multipágina servidas por Vite.
- `assets/`: imágenes y datos estáticos.
- `src/`: módulos JavaScript, librería compartida y estilos.
- `src/legacy/`: scripts clásicos que siguen activos en páginas existentes.
- `supabase/`: configuración y migraciones SQL.
- `docs/`: guías de configuración y uso.
- `dist/`: salida generada por Vite; no se versiona.
