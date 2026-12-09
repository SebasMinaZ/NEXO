import Image from "next/image";
import { IMAGEN_PORTADA } from "../lib/imagenes";
import estilos from "./Portada.module.css";

type Props = { agentes: number; misiones: number };

// Portada de la campaña: imagen a lo ancho, título, botón hacia las misiones y la franja de lema.
export function Portada({ agentes, misiones }: Props) {
  return (
    <>
      <section className={estilos.portada} aria-labelledby="titulo-portada">
        <Image
          src={IMAGEN_PORTADA}
          alt="Tres guardianes de Ciudad Nexo en una azotea al anochecer"
          fill
          priority
          sizes="(min-width: 1440px) 1440px, 100vw"
          className={estilos.imagen}
        />
        <div className={estilos.texto}>
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">
            El mañana
            <br />
            necesita
            <br />
            <em>un equipo.</em>
          </h1>
          <p className={estilos.subtitulo}>
            Elige a quienes harán la diferencia.
            <br />
            Forma tu escuadrón. Protege la ciudad.
          </p>
          <a className={estilos.accion} href="#misiones">
            Elegir una misión <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className={estilos.pie}>
          <span>01 / Protocolo amanecer</span>
          <span>
            {agentes} agentes · {misiones} misiones
          </span>
        </div>
      </section>
      <div className={estilos.cinta}>
        <span>Un universo original</span>
        <p>Distintos poderes. Un mismo propósito.</p>
        <span>Reto 04 / Frontend</span>
      </div>
    </>
  );
}
