# NORMAMB — Plataforma de Normativa Ambiental (Calidad del Aire y Emisiones Atmosféricas)

Plataforma web institucional y Progressive Web App (PWA) instalable en Android orientada a la consulta, trazabilidad jurídica, comparación internacional y análisis técnico de normativa sobre **calidad ambiental del aire** y **control de emisiones atmosféricas** en el Perú.

## Módulos implementados

1. **Panel Principal (`/`):** indicadores de normas vigentes/derogadas, contaminantes, ECA, LMP, protocolos, distribución estadística, últimas actualizaciones y contaminantes más consultados.
2. **Línea de Tiempo Normativa 1996–2026 (`/linea-tiempo`):** filtros cronológicos, estado de vigencia, relaciones dirigidas (`deroga`, `modifica`, `complementa`, `sustituye`, `reglamenta`), ficha técnica y acceso directo a PDF.
3. **Comparador Nacional e Internacional (`/comparador`):** contraste Perú vs. OMS (2021), US EPA (NAAQS) y Unión Europea con gráficos Recharts, evolución histórica, brechas porcentuales, distinción jurídica y protección estricta contra comparación de unidades o periodos distintos.
4. **Explorador y Fichas de Contaminantes (`/contaminantes`):** búsqueda tolerante a tildes, fórmulas químicas (`PM2.5`, `C6H6`, `SO2`), código CAS y sinónimos, con ficha técnica de 16 secciones.
5. **Repositorio Normativo y Documental (`/repositorio`):** biblioteca con los 23 archivos verificados de `PAGINA WEB/` más normativa reciente 2020–2026, vista previa PDF directa por URL y descarga.
6. **Control de Emisiones Atmosféricas (`/emisiones`):** matriz de LMP por sector productivo (minería-metalurgia, hidrocarburos, termoeléctrica, cemento/cal, pesquería y transporte automotor).
7. **Autenticación y Administración (`/admin`):** rutas protegidas, CRUD con validación anti-duplicados, carga PDF validada, gestión de categorías/usuarios y bitácora de auditoría.

## Stack tecnológico

- **Frontend:** React 19, TypeScript, Vite 6, React Router 7, Tailwind CSS, Recharts, Lucide SVG.
- **PWA (Android / Escritorio):** `vite-plugin-pwa` (Workbox), `manifest.webmanifest` (`es-PE`), iconos `192px`, `512px` y `maskable`, aviso de conexión offline.
- **Base de datos y seguridad:** PostgreSQL + Supabase (`supabase/migrations/001_initial_schema.sql`, `002_rls_policies.sql` y `supabase/seed.sql`). Si no hay variables `.env`, la plataforma opera automáticamente en modo de consulta local verificada.
- **Despliegue:** Vercel (`vercel.json`).

## Ejecución local

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`. Los documentos de `PAGINA WEB/` se sirven automáticamente bajo `/documentos/...` sin necesidad de duplicar archivos ni codificar PDFs en base64.

## Compilación para producción y Vercel

```bash
npm run build
npm run preview
```

## Conexión a Supabase (Producción)

1. Crear un proyecto en Supabase y copiar `.env.example` a `.env`.
2. Ejecutar en el SQL Editor de Supabase:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/seed.sql`
3. Configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Vercel.
4. Crear usuario administrador en Supabase Auth y asignarle `role = 'admin'` en `public.profiles`.

> La versión académica previa en Python/Streamlit se preserva intacta en `legacy/app.py` y `data/catalogo_normativo.csv`.
