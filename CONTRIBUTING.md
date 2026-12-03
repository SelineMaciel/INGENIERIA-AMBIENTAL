# Guía de Trabajo Colaborativo (Equipo de 4 Integrantes)

Este proyecto está estructurado por capas y módulos independientes para minimizar conflictos de fusión en Git y GitHub.

## División de responsabilidades por carpeta

| Integrante | Rol | Carpetas principales |
| :--- | :--- | :--- |
| **Integrante 1** | Frontend y experiencia de usuario | `src/components/layout/`, `src/components/ui/`, `src/index.css`, `tailwind.config.js`, `src/pages/DashboardPage.tsx`, `src/pages/RepositoryPage.tsx` |
| **Integrante 2** | Backend, base de datos y seguridad | `supabase/migrations/`, `supabase/seed.sql`, `src/services/supabaseClient.ts`, `src/context/PlatformContext.tsx`, `src/pages/AdminLoginPage.tsx`, `src/pages/AdminDashboardPage.tsx`, `vercel.json` |
| **Integrante 3** | Investigación y estructuración normativa | `src/data/normsAndRelations.ts`, `src/data/sectorsAndEmissions.ts`, `src/data/protocolsAndDocuments.ts`, `PAGINA WEB/`, `src/pages/TimelinePage.tsx`, `src/pages/EmissionsPage.tsx` |
| **Integrante 4** | Análisis comparativo, contaminantes y visualización | `src/data/pollutants.ts`, `src/data/standards.ts`, `src/pages/ComparatorPage.tsx`, `src/pages/PollutantsPage.tsx`, `src/pages/PollutantDetailPage.tsx` |

## Flujo de ramas Git recomendado

1. Mantener `main` siempre estable y desplegable en Vercel.
2. Crear ramas por funcionalidad y rol:
   - `feat/ui-editorial-nav`
   - `feat/db-supabase-rls`
   - `data/normativa-lmp-2026`
   - `feat/comparador-recharts`
3. Antes de abrir un Pull Request hacia `main`:
   ```bash
   npm run lint
   npm run build
   ```
4. Toda incorporación de normas o valores en `src/data/` o `supabase/seed.sql` debe citar documento oficial verificable (`El Peruano`, `gob.pe`, `SINIA`, `OMS`, `US EPA`, `EUR-Lex`).
