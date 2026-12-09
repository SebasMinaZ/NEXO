import path from "node:path";
import type { NextConfig } from "next";

// La raíz de nexo-taller está dos niveles arriba. Así Next.js acepta los archivos
// compartidos de packages/dominio y packages/estilos.
const nextConfig: NextConfig = {
  turbopack: { root: path.join(__dirname, "../..") },
  // Las imágenes de la ciudad y de los héroes las publica la API docente: se permiten solo esas rutas.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "frontend-ucaldas-yanethm.fly.dev", pathname: "/imagenes/nexo/**" },
    ],
  },
};

export default nextConfig;
