export function formatDecimalId(value: number, fractionDigits = 1): string {
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

export function formatIntegerId(value: number): string {
  return Math.round(value).toLocaleString('id-ID');
}

/**
 * Returns current ISO-like timestamp in Asia/Jakarta (+07:00) so date slicing (YYYY-MM-DD)
 * always matches local Jakarta date.
 */
export function getJakartaTimestamp(): string {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const jkt = new Date(utcMs + 7 * 3600000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${jkt.getFullYear()}-${pad(jkt.getMonth() + 1)}-${pad(jkt.getDate())}T${pad(
    jkt.getHours()
  )}:${pad(jkt.getMinutes())}:${pad(jkt.getSeconds())}+07:00`;
}

export const INDONESIAN_MONTHS = [
  { value: 1, label: 'Januari', short: 'Jan' },
  { value: 2, label: 'Februari', short: 'Feb' },
  { value: 3, label: 'Maret', short: 'Mar' },
  { value: 4, label: 'April', short: 'Apr' },
  { value: 5, label: 'Mei', short: 'Mei' },
  { value: 6, label: 'Juni', short: 'Jun' },
  { value: 7, label: 'Juli', short: 'Jul' },
  { value: 8, label: 'Agustus', short: 'Agu' },
  { value: 9, label: 'September', short: 'Sep' },
  { value: 10, label: 'Oktober', short: 'Okt' },
  { value: 11, label: 'November', short: 'Nov' },
  { value: 12, label: 'Desember', short: 'Des' },
];
