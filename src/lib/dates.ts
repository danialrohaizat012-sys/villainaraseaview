// Semua tarikh ialah rentetan "YYYY-MM-DD" (tiada zon waktu). "Hari ini" ikut Asia/Kuala_Lumpur.

export const TZ = "Asia/Kuala_Lumpur";

export function todayMY(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

export function isISODate(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + "T00:00:00Z"));
}

export function addDays(d: string, n: number): string {
  const t = new Date(d + "T00:00:00Z");
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
}

export function eachNight(checkIn: string, checkOut: string): string[] {
  const out: string[] = [];
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) out.push(d);
  return out;
}

export function dow(d: string): number {
  return new Date(d + "T00:00:00Z").getUTCDay();
}

const BULAN = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
const BULAN_PENUH = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
const HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];

export function fmtDate(d: string): string {
  const [y, m, day] = d.split("-").map(Number);
  return `${day} ${BULAN[m - 1]} ${y}`;
}
export function fmtDateLong(d: string): string {
  const [y, m, day] = d.split("-").map(Number);
  return `${HARI[dow(d)]}, ${day} ${BULAN_PENUH[m - 1]} ${y}`;
}
export function monthName(m: number) { return BULAN_PENUH[m - 1]; }
export function dayShort(d: string) { return HARI[dow(d)].slice(0, 3); }

export function startOfMonth(d: string) { return d.slice(0, 8) + "01"; }
export function endOfMonth(d: string) {
  const [y, m] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}
