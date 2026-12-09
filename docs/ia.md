# Registro de uso de IA (paso 26)

Cómo trabajé: usé Claude en el chat como revisor y Claude Code como agente de código. Yo decidí qué se aceptaba, validé en la plataforma del curso y me encargué de Git. Este archivo no contiene tokens, claves, correos ni datos personales.

## 1. Caso `normalizarIds`

**Fragmento propuesto por la IA**

```ts
valor.map(Number).filter(Boolean)
```

**Requisitos que incumple.** Con la entrada `[2, "2", 0, -3, 1.5, true, 2, 9]` devuelve `[2, 2, -3, 1.5, 1, 2, 9]`; lo esperado es `[2, 9]`.

| Requisito | Qué hace la propuesta |
|---|---|
| No convertir textos ni booleanos | `Number("2")` da 2 y `Number(true)` da 1: entran como IDs. |
| Solo enteros positivos | `Boolean` solo descarta `0` y `NaN`; deja pasar `-3` y `1.5`. |
| Sin duplicados, en orden | No quita el segundo `2`. |
| Si no es un array, devolver `[]` | No lo comprueba: `"abc".map` no existe y lanza `TypeError`. |
| No mutar la entrada | Lo cumple, pero no compensa lo anterior. |

**Corrección** (`packages/dominio/normalizarIds.ts`)

```ts
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) {
    return [];
  }
  const ids = valor.filter(
    (elemento): elemento is number => typeof elemento === "number" && Number.isInteger(elemento) && elemento > 0,
  );
  return [...new Set(ids)];
}
```

`typeof` impide convertir `"2"` y `true`; `Number.isInteger` y `> 0` dejan fuera decimales, cero, negativos, `NaN` e `Infinity`; `Set` quita repetidos conservando el orden; `filter` crea un array nuevo y no toca la entrada.

**Pruebas**
- Script temporal fuera del repositorio con el ejemplo y los casos de borde.
- Pruebas de Vitest en `tests/unit/normalizarIds.test.ts` (7 casos). Una de ellas fija la salida de la propuesta de IA para que quede documentado su fallo.
- La plataforma del curso: "Pruebas superadas".

**Dónde se usa.** En `apps/web/components/FichaEquipo.tsx`, en el formulario "Reemplazar nombre e integrantes". Se usa para **validar**, no para ocultar: si `normalizarIds` descarta algo de lo escrito (inválido o repetido), se muestra un aviso con `role="alert"` y no se envía. No se usa en `formulario.ts`, donde los errores los reporta Zod.

**Pendiente.** La integración en `FichaEquipo` no tiene prueba automática: se comprueba a mano en el navegador.

## 2. Usos de IA en el proyecto

### Uso 1 · Servicios web (paso 17)
- **Prompt resumido:** implementar `obtenerHeroes`, `obtenerHeroe` y `crearEquipo` según `nexo-servicios-estudiante.md`, con error HTTP con `status`, error de red sin `status` y "Respuesta inválida".
- **Fragmento recibido:** el helper de errores de `apps/web/lib/api.ts`:

  ```ts
  async function revisar(response: Response): Promise<void> {
    if (response.ok) return;
    const cuerpo = await leerJSON(response);
    const detalle = esObjeto(cuerpo) && esObjeto(cuerpo.error) ? cuerpo.error.mensaje : undefined;
    const mensaje = typeof detalle === "string" ? detalle : `Error ${response.status}`;
    throw Object.assign(new Error(mensaje), { status: response.status });
  }
  ```

- **Revisión humana:** comparé el formato de error con la guía; pedí validar las respuestas y no crear `listarEquipos` (era del paso 18).
- **Prueba:** script con `fetch` simulado y "Pruebas superadas" en la plataforma.

### Uso 2 · GraphQL (paso 22)
- **Prompt resumido:** `consultarMision` y `asignarEquipo` por `POST /graphql`, rechazando `errors` aunque el HTTP sea 200.
- **Fragmento recibido:** el manejo de `errors` en `apps/web/lib/consultas.ts`:

  ```ts
  function extraerDatos(cuerpo: unknown): Record<string, unknown> {
    if (esObjeto(cuerpo) && Array.isArray(cuerpo.errors) && cuerpo.errors.length > 0) {
      const primero: unknown = cuerpo.errors[0];
      const mensaje = esObjeto(primero) && typeof primero.message === "string" ? primero.message : "Error de GraphQL";
      const estado = esObjeto(primero) && esObjeto(primero.extensions) ? primero.extensions.status : undefined;
      throw new ErrorGraphQL(mensaje, typeof estado === "number" ? estado : undefined);
    }
    if (!esObjeto(cuerpo) || !esObjeto(cuerpo.data)) throw new RespuestaInvalidaError();
    return cuerpo.data;
  }
  ```

- **Revisión humana:** pedí copiar `extensions.status` como `status` para que el 401 limpie la sesión; pedí que, tras asignar, se lleve a `/asignaciones` en vez de mostrar un enlace.
- **Prueba:** script con 200 + `errors`, 404 y 401; "Pruebas superadas" en la plataforma.

### Uso 3 · Caché del catálogo (paso 25)
- **Prompt resumido:** `crearCacheCatalogo` con deduplicación, invalidación y reintento, aplicada solo al catálogo público.
- **Fragmento recibido:** `apps/web/lib/cacheCatalogo.ts` y su uso en `lib/catalogo.ts`. La idea central es guardar la promesa, no el valor:

  ```ts
  let vigente: Promise<T> | null = null;
  const obtener = (): Promise<T> => {
    if (vigente) return vigente;
    const promesa = cargar();
    vigente = promesa;
    promesa.catch(() => {
      if (vigente === promesa) vigente = null;
    });
    return promesa;
  };
  ```

  (Versión resumida; el archivo real también cubre el fallo síncrono de `cargar`.)
- **Revisión humana:** detecté que, con la caché en el servidor, la pestaña Network del navegador no muestra las llamadas a la API; pedí un registro solo en desarrollo para medir (`console.log` en `pedirPagina`, bajo `NODE_ENV === "development"`).
- **Prueba:** prueba de Vitest de deduplicación y "Pruebas superadas" en la plataforma.

### Uso 4 · `revisor-nexo`
Subagente que lee en la plataforma la ficha de cada paso y revisa las propuestas del agente de código antes de que yo las apruebe. No escribe código del proyecto: yo apruebo y hago Git. En el paso 26 leyó la ficha y revisó `normalizarIds` contra ella.

## 3. Sugerencias rechazadas

1. **Paso 18: usuario de prueba falso en la sesión.** La IA propuso guardar un usuario de prueba falso en la sesión para usar el token temporal; la cabecera habría mostrado un nombre inexistente. **Motivo:** inventa datos. **Alternativa:** un contexto temporal que guarda solo el token.
2. **Paso 25: "segundo lector" en la interfaz.** La IA propuso mostrar el total de héroes en el encabezado solo para evidenciar la deduplicación. **Motivo:** agrega una función que el paso no pide. **Alternativa:** una prueba de Vitest de deduplicación.
