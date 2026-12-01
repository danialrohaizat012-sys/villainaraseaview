export function rm(n: number, decimals = false) {
  return "RM" + n.toLocaleString("en-MY", { minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: 2 });
}

export function normalizePhone(p: string) {
  let s = p.replace(/[^\d+]/g, "");
  if (s.startsWith("+")) s = s.slice(1);
  if (s.startsWith("0")) s = "6" + s;
  return "+" + s;
}
