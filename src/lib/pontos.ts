export type TipoPonto = "inicio" | "pausa" | "retomada" | "fim";

export const TIPOS_PONTO: TipoPonto[] = ["inicio", "pausa", "retomada", "fim"];

export type RegistroPonto = { tipo: TipoPonto; data_hora: string };

// America/Sao_Paulo não tem horário de verão desde 2019: offset fixo de -3h.
const OFFSET_MS = -3 * 3600_000;
const DIA_MS = 24 * 3600_000;

/** Chave "YYYY-MM-DD" do dia (horário de Brasília) de um instante. */
export function chaveDia(ms: number): string {
  return new Date(ms + OFFSET_MS).toISOString().slice(0, 10);
}

/** Início (em ms UTC) do dia de Brasília que contém `ms`. */
function inicioDoDia(ms: number): number {
  return Math.floor((ms + OFFSET_MS) / DIA_MS) * DIA_MS - OFFSET_MS;
}

/**
 * Soma segundos trabalhados por dia. Trecho = inicio/retomada → pausa/fim.
 * Trechos que cruzam a meia-noite são divididos entre os dias.
 * Se o último trecho ainda está aberto, conta até `agora`.
 */
export function segundosPorDia(
  registros: RegistroPonto[],
  agora: number,
): Map<string, number> {
  const porDia = new Map<string, number>();
  const somar = (de: number, ate: number) => {
    let cursor = de;
    while (cursor < ate) {
      const fimDia = inicioDoDia(cursor) + DIA_MS;
      const corte = Math.min(ate, fimDia);
      const k = chaveDia(cursor);
      porDia.set(k, (porDia.get(k) ?? 0) + (corte - cursor) / 1000);
      cursor = corte;
    }
  };

  let aberto: number | null = null;
  for (const r of registros) {
    const t = Date.parse(r.data_hora);
    if (r.tipo === "inicio" || r.tipo === "retomada") {
      if (aberto === null) aberto = t;
    } else if (aberto !== null) {
      somar(aberto, t);
      aberto = null;
    }
  }
  if (aberto !== null) somar(aberto, agora);
  return porDia;
}

export type DiaResumo = { chave: string; rotulo: string; segundos: number };

const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

/** Últimos `n` dias (o mais antigo primeiro, hoje por último). */
export function ultimosDias(
  porDia: Map<string, number>,
  agora: number,
  n: number,
): DiaResumo[] {
  const base = inicioDoDia(agora);
  return Array.from({ length: n }, (_, i) => {
    const ms = base - (n - 1 - i) * DIA_MS + 12 * 3600_000; // meio-dia, evita borda
    const chave = chaveDia(ms);
    const dow = new Date(ms + OFFSET_MS).getUTCDay();
    return {
      chave,
      rotulo: DIAS_SEMANA[dow],
      segundos: Math.round(porDia.get(chave) ?? 0),
    };
  });
}

export type Estado = "trabalhando" | "pausado" | "encerrado" | "sem-registro";

export function estadoAtual(registros: RegistroPonto[]): Estado {
  const ultimo = registros[registros.length - 1];
  if (!ultimo) return "sem-registro";
  if (ultimo.tipo === "inicio" || ultimo.tipo === "retomada") return "trabalhando";
  if (ultimo.tipo === "pausa") return "pausado";
  return "encerrado";
}

/** "2h 05min" / "35min" / "0min" */
export function formatarHoras(segundos: number): string {
  const total = Math.max(0, Math.round(segundos / 60));
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}min` : `${m}min`;
}

export const ROTULO_TIPO: Record<TipoPonto, string> = {
  inicio: "Início do trabalho",
  pausa: "Pausa",
  retomada: "Retomada",
  fim: "Fim do trabalho",
};
