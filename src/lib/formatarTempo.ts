const dois = (n: number) => String(n).padStart(2, "0");

/** Formata segundos totais como "MM:SS" ou "HH:MM:SS" (quando passa de 1h). */
export function formatarTempo(totalSegundos: number): string {
  const total = Math.max(0, Math.floor(totalSegundos));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${dois(h)}:${dois(m)}:${dois(s)}` : `${dois(m)}:${dois(s)}`;
}
