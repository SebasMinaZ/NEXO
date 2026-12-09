import { useEffect, useState } from "react";
import { cargarMediaWasm, mediaJS, type FuncionMedia } from "@dominio/potencia";

// Dirección del binario. VITE_WASM_URL permite apuntar a una dirección inexistente para probar la carga fallida.
const URL_WASM = import.meta.env.VITE_WASM_URL || `${import.meta.env.BASE_URL}potencia.wasm`;

// Empieza con la versión JavaScript. Si el WASM carga bien, cambia a él; si falla, se queda en JavaScript.
export function useMedia() {
  const [estado, setEstado] = useState<{ media: FuncionMedia; fuente: "JavaScript" | "WASM"; aviso: string }>({
    media: mediaJS,
    fuente: "JavaScript",
    aviso: "",
  });
  useEffect(() => {
    let activo = true;
    cargarMediaWasm(URL_WASM)
      .then(media => {
        if (activo) setEstado({ media, fuente: "WASM", aviso: "" });
      })
      .catch((e: unknown) => {
        console.warn("No se pudo cargar potencia.wasm; se usa JavaScript.", e);
        if (activo)
          setEstado({ media: mediaJS, fuente: "JavaScript", aviso: "WASM no disponible: se usa JavaScript." });
      });
    return () => {
      activo = false;
    };
  }, []);
  return estado;
}
