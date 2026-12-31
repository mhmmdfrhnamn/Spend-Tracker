const SHORT_MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

const FULL_MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

/**
 * Format nominal bulat ke format Rupiah Indonesia tanpa desimal `,00`.
 * Contoh: 25000 -> "Rp 25.000", 15000000 -> "Rp 15.000.000"
 */
export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(safeAmount);
  return `Rp ${formatted}`;
}

/**
 * Format tanggal ke format Bahasa Indonesia singkat.
 * Contoh: "2026-12-29" -> "29 Des 2026"
 */
export function formatDateID(input: Date | string): string {
  const date = typeof input === "string" ? parseISODateSafe(input) : input;
  if (Number.isNaN(date.getTime())) return "-";

  const day = date.getUTCDate();
  const month = SHORT_MONTHS_ID[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Format key bulan "YYYY-MM" ke label Bahasa Indonesia.
 * Contoh: "2026-12" -> "Desember 2026"
 */
export function formatMonthYearID(monthKey: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return monthKey;

  return `${FULL_MONTHS_ID[monthIndex]} ${year}`;
}

/**
 * Ambil tanggal hari ini dalam format "YYYY-MM-DD" sesuai waktu lokal.
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Ambil bulan berjalan dalam format "YYYY-MM" sesuai waktu lokal.
 */
export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Ubah Date/ISO string menjadi format input date "YYYY-MM-DD" (berbasis UTC).
 */
export function toDateInputValue(input: Date | string): string {
  const date = typeof input === "string" ? parseISODateSafe(input) : input;
  if (Number.isNaN(date.getTime())) return getTodayDateString();

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Parse tanggal "YYYY-MM-DD" atau ISO string ke Date UTC yang aman dari geser timezone.
 */
export function parseISODateSafe(value: string): Date {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  }
  return new Date(value);
}

/**
 * Geser bulan "YYYY-MM" sebanyak delta bulan (-1 untuk sebelumnya, +1 untuk berikutnya).
 */
export function shiftMonthKey(monthKey: string, delta: number): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return getCurrentMonthKey();

  const year = Number(match[1]);
  const month = Number(match[2]);
  const shifted = new Date(Date.UTC(year, month - 1 + delta, 1));
  const nextYear = shifted.getUTCFullYear();
  const nextMonth = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  return `${nextYear}-${nextMonth}`;
}

/**
 * Geser tanggal "YYYY-MM-DD" sebanyak delta hari (-1 untuk kemarin, +1 untuk besok).
 */
export function shiftDateString(dateStr: string, delta: number): string {
  const date = parseISODateSafe(dateStr);
  if (Number.isNaN(date.getTime())) return getTodayDateString();

  date.setUTCDate(date.getUTCDate() + delta);
  const nextYear = date.getUTCFullYear();
  const nextMonth = String(date.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(date.getUTCDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

/**
 * Format string digit mentah menjadi tampilan ribuan bertitik (contoh: "25000" -> "25.000").
 */
export function formatDigitsWithDots(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const normalized = digits.replace(/^0+(?=\d)/, "");
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
