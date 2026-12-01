export function formatInt(n: number): string {
  return Math.round(n).toLocaleString('pt-BR');
}

export function formatClock(totalSeconds: number): string {
  const whole = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function formatRating(n: number): string {
  return n.toFixed(1).replace('.', ',');
}
