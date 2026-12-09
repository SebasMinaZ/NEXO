function linealizar(valor: number): number {
  const canal = valor / 255;
  return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
}

function canalesLinealizados(hex: string): [number, number, number] {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error("El color debe tener el formato #rrggbb");
  }

  return [
    linealizar(Number.parseInt(hex.slice(1, 3), 16)),
    linealizar(Number.parseInt(hex.slice(3, 5), 16)),
    linealizar(Number.parseInt(hex.slice(5, 7), 16)),
  ];
}

export function luminancia(hex: string): number {
  const [rojo, verde, azul] = canalesLinealizados(hex);
  return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
}

function razonContraste(a: string, b: string): number {
  const luminanciaA = luminancia(a);
  const luminanciaB = luminancia(b);
  const mayor = Math.max(luminanciaA, luminanciaB);
  const menor = Math.min(luminanciaA, luminanciaB);
  return (mayor + 0.05) / (menor + 0.05);
}

export function contraste(a: string, b: string): number {
  return Math.round(razonContraste(a, b) * 100) / 100;
}

export function cumpleAA(texto: string, fondo: string, grande = false): boolean {
  return razonContraste(texto, fondo) >= (grande ? 3 : 4.5);
}
