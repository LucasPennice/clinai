export const formatDecimal = (value: number, maximumFractionDigits = 1) =>
  value.toLocaleString('es-AR', { maximumFractionDigits });
