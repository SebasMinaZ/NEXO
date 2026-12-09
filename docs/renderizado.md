# Cómo se renderiza cada parte

| Ruta o parte | Estrategia | Cuándo se genera el HTML |
| --- | --- | --- |
| `/acerca` | SSG | Una vez, al ejecutar `npm run build` |
| `/catalogo` | SSR | En cada petición, porque la página depende de `?pagina=` en la URL |
| Planificador (`/formacion/[id]`) | CSR | Pendiente: se construye en los pasos de formación |

## RSC: qué es de servidor y qué de cliente

- Servidor: `app/catalogo/page.tsx` pide una página de héroes, la valida y pasa los héroes como props. Su código no se envía al navegador.
- Cliente (`"use client"`): `FiltrosCatalogo`, `Cabecera`, `Proveedores` y las pantallas de error.

## Qué llega al HTML

- `/catalogo`: el título, los filtros y las seis tarjetas de la página pedida ya escritas, además de los datos de los héroes que recibe el filtro.
- `/acerca`: todo su texto.

## Qué JavaScript se hidrata

La hidratación conecta los eventos en el HTML que ya llegó. En `/catalogo` se hidratan los componentes de cliente: el filtro (por eso se puede escribir y elegir un rol), la cabecera y los proveedores. `/acerca` no tiene nada propio que hidratar, solo la cabecera y los proveedores del layout.

## Datos al día frente a datos estáticos

Al pedir los héroes en cada visita, el catálogo siempre está al día, pero cada visita espera a la API. Una página estática responde más rápido, pero solo cambia al volver a construir.
