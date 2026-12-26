export function money(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

export function moneyPrecise(value) {
  if (Number.isInteger(value)) return value.toLocaleString("ru-RU") + " ₽";
  return value.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ₽";
}

export function dateTime(iso) {
  return new Date(iso).toLocaleString("ru-RU");
}

export function share(part, whole) {
  return whole === 0 ? 0 : Math.round(part / whole * 100);
}
