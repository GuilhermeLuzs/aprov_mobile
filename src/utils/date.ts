const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const diff = now.getTime() - new Date(iso).getTime();
  if (diff < MINUTE) return 'agora';
  if (diff < HOUR) return `há ${Math.floor(diff / MINUTE)} min`;
  if (diff < DAY) return `há ${Math.floor(diff / HOUR)} h`;
  if (diff < WEEK) {
    const days = Math.floor(diff / DAY);
    return days <= 1 ? 'há 1 dia' : `há ${days} dias`;
  }
  if (diff < MONTH) {
    const weeks = Math.floor(diff / WEEK);
    return weeks <= 1 ? 'há 1 semana' : `há ${weeks} semanas`;
  }
  if (diff < YEAR) {
    const months = Math.floor(diff / MONTH);
    return months <= 1 ? 'há 1 mês' : `há ${months} meses`;
  }
  const years = Math.floor(diff / YEAR);
  return years <= 1 ? 'há 1 ano' : `há ${years} anos`;
}

export function formatDayMonth(isoDay: string): string {
  const [, month, day] = isoDay.slice(0, 10).split('-');
  return `${day}/${month}`;
}

export function isPastDay(isoDay: string, now: Date = new Date()): boolean {
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  return isoDay.slice(0, 10) < today;
}

export function formatMomentDayMonth(iso: string): string {
  const moment = new Date(iso);
  const day = String(moment.getDate()).padStart(2, '0');
  const month = String(moment.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

export function byNewest(a: { createdAt: string }, b: { createdAt: string }): number {
  return Date.parse(b.createdAt) - Date.parse(a.createdAt);
}
