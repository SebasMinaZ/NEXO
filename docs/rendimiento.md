# Rendimiento · paso 25

Este documento se llena con **mediciones reales**. Las celdas vacías (`…`) las completa quien mide; no se inventan cifras.

## 1. Qué se cambió

- `apps/web/lib/cacheCatalogo.ts`: `crearCacheCatalogo(cargar)` guarda la **promesa**, así que dos lecturas simultáneas comparten una sola carga. Un fallo no se guarda. `invalidar()` descarta la promesa vigente, y una promesa antigua no pisa la nueva.
- `apps/web/lib/catalogo.ts`: `obtenerHeroes(pagina)` usa una caché por página; `invalidarCatalogo()` las descarta todas.
- `apps/web/app/catalogo/acciones.ts` y `components/BotonActualizar.tsx`: el botón **Actualizar** invalida la caché y vuelve a renderizar `/catalogo`.
- `tests/web/catalogoCache.test.ts`: prueba con Vitest la deduplicación y la invalidación.

Esto prueba **deduplicación de peticiones**, no una mejora de Core Web Vitals.

## 2. Limitaciones de la caché

- **No vence.** Si el catálogo cambia en la API, el servidor sigue mostrando lo anterior hasta que alguien pulse «Actualizar» o se reinicie el servidor.
- **«Actualizar» es global.** La caché es del servidor: invalidarla afecta a todos los visitantes, no solo a quien pulsó.
- **Varias instancias.** En un despliegue con varias instancias del servidor, cada una tiene su propia caché; «Actualizar» solo invalida la de la instancia que atendió la acción.
- **Solo datos públicos.** Se usa únicamente para `obtenerHeroes` (el endpoint no envía token ni cookies). Nunca para equipos, asignaciones, misiones ni datos de sesión.
- **Memoria.** Una página que falla (por ejemplo `?pagina=999`, que da 404) no se guarda, así que el almacén no crece con números inventados.

## 3. Imágenes y lazy loading

`apps/web` **no muestra imágenes** hoy: `TarjetaHeroe` solo pinta texto. El campo `arte.retrato` de la API es una hoja de sprites (6 columnas × 3 filas), no un retrato suelto, y la portada de Ciudad Nexo sigue pendiente en otros pasos. Por eso en este paso **no se tocó ninguna imagen** y no hay nada que optimizar ni cargar de forma diferida.
Cuando existan imágenes: usar `next/image` (con `width` y `height` o `sizes`), `priority` solo en la imagen del primer pantallazo, y `loading="lazy"` (el valor por defecto de `next/image`) en el resto.

## 4. Conteo de peticiones a la API (antes / después)

Como la caché es del servidor, la pestaña Network del navegador **no** muestra las llamadas a la API. Se cuentan en la consola donde corre `next dev`, que imprime `[catálogo] petición a la API: /heroes?pagina=N` cada vez que se llama a la API (solo en desarrollo).

Cómo repetirlo:

1. Reinicia `npm run dev` en `apps/web` (la caché está vacía) y limpia la consola.
2. Abre `/catalogo` y recárgalo N veces; cuenta las líneas `[catálogo]`.
3. Pulsa «Actualizar», recarga otra vez y vuelve a contar.
4. Para el «antes»: en la rama anterior (sin caché), repite el paso 2. Ahí no existe el registro; cuenta con `console.log` temporal en `obtenerHeroes` o compara con el código de `main`.

| Escenario | Visitas a `/catalogo` | Peticiones a la API (consola del servidor) |
|---|---|---|
| Antes (sin caché) | … | … |
| Después (con caché), sin pulsar «Actualizar» | … | … |
| Después, tras pulsar «Actualizar» y recargar | … | … |

## 5. Tiempo del documento `/catalogo` (Network)

Network → filtro «Doc» → fila `catalogo` → columna Tiempo. Misma red y misma máquina en todas las pruebas; desactivar caché del navegador. La primera visita tras arrancar incluye compilación en desarrollo: para comparar, usa `npm run build` y `npm run start`.

| Visita | Antes (sin caché) | Después (con caché) |
|---|---|---|
| Primera | … ms | … ms |
| Segunda | … ms | … ms |
| Tercera | … ms | … ms |

## 6. Lighthouse (tres corridas en las mismas condiciones)

Condiciones: `npm run build` + `npm run start` en `apps/web`, ventana de incógnito sin extensiones, mismo perfil (móvil o escritorio) y misma red simulada, URL `http://localhost:3000/catalogo`.

| Métrica | Corrida 1 | Corrida 2 | Corrida 3 | Mediana |
|---|---|---|---|---|
| Rendimiento (puntaje) | … | … | … | … |
| LCP (s) | … | … | … | … |
| TBT (ms) | … | … | … | … |
| CLS | … | … | … | … |

Antes y después de la caché: repite la tabla en cada caso.

## 7. Limitaciones de las métricas (laboratorio frente a campo)

- **Lighthouse es de laboratorio:** mide una carga simulada en una máquina y red concretas. No refleja a usuarios reales.
- **INP no se mide en laboratorio.** Lighthouse no lo calcula porque necesita interacciones reales; **TBT** es el sustituto de laboratorio. El INP de verdad solo sale de datos de campo.
- **No hay datos de campo** (CrUX o similares) para un proyecto que corre en `localhost`.
- Una máquina en uso, extensiones o un servidor en modo desarrollo alteran los resultados; por eso se piden tres corridas y la mediana.
- La caché cambia cuánto tarda el servidor en responder el documento, así que puede mover algo el LCP, pero no hay garantía: se mide, no se supone.

## 8. Análisis del bundle (sin instalar dependencias)

Se usó `npx next analyze --output` (incluido en Next 16.5.1, solo Turbopack), que escribe el resultado en `apps/web/.next/diagnostics/analyze`. Para explorarlo con interfaz: `npx next analyze` dentro de `apps/web`. Las cifras de abajo salen de `.next/diagnostics/route-bundle-stats.json` (JavaScript de la primera carga, **sin comprimir**), medidas el 2026-12-09:

| Ruta | JS de primera carga |
|---|---|
| `/` , `/acerca`, `/coordinacion`, `/heroes/[id]`, `/_not-found` | 462 KB |
| `/catalogo` | 465 KB |
| `/ingresar` | 464 KB |
| `/asignaciones`, `/asignaciones/[id]`, `/equipos/[id]`, `/formacion/[id]` | 466–468 KB |
| `/equipos` | 615 KB |

Lectura: casi todo (≈ 462 KB) es el código común de React y Next. `/catalogo` pesa ≈ 3 KB más que la ruta base; no se midió la versión sin el botón «Actualizar», así que no se atribuye ese margen al botón. `/equipos` es la ruta más pesada (+153 KB sobre la base); probablemente por el formulario de equipos (React Hook Form y Zod, paso 20), pero eso no se verificó en el análisis: abre `npx next analyze` para confirmarlo. Sería la candidata a `next/dynamic` si se quisiera reducir.
