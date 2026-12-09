export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) {
    return [];
  }
  const ids = valor.filter(
    (elemento): elemento is number => typeof elemento === "number" && Number.isInteger(elemento) && elemento > 0,
  );
  return [...new Set(ids)];
}
