# Decisión de arquitectura: Next.js para la aplicación final

## Contexto

NEXO tiene varias pantallas (campaña, catálogo, expediente, formación, equipos, ingreso y coordinación) y cada héroe necesita una dirección propia que se pueda abrir y recargar. La API la proporciona el curso.

## Opciones

| Criterio | Next.js (App Router) | React con Vite (laboratorio) |
| --- | --- | --- |
| Rutas | Incluidas, según las carpetas | Hay que agregar un enrutador |
| Carga, error y no encontrado | Archivos especiales por ruta | Se programan a mano |
| Primera carga | Puede generar HTML en el servidor | El navegador descarga JavaScript y luego pinta |
| Aprendizaje | Hay que distinguir componentes de servidor y de cliente | Más simple |
| Publicación | Para renderizar en el servidor necesita un entorno que ejecute Node | Basta un hosting de archivos estáticos |

## Decisión

Usar Next.js en apps/web. El laboratorio Vite se conserva para los pasos 1 a 14.

## Por qué

El flujo tiene rutas dinámicas y layout compartido, y Next.js ya resuelve ambas cosas.

## Qué se paga a cambio

Más conceptos (servidor y cliente) y dos instalaciones de dependencias en el repositorio.
