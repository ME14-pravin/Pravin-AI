export function formatDisplay(value) {
  if (value === null || value === undefined || value === "") return "0";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return String(value);
  if (Math.abs(numeric) > 999999999 || (Math.abs(numeric) > 0 && Math.abs(numeric) < 0.0000001)) {
    return numeric.toExponential(6);
  }
  return Number(numeric.toFixed(10)).toString();
}
