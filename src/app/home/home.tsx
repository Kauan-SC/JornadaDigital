"use client";

import { useCallback, useEffect, useState } from "react";
import { formatarTempo } from "@/lib/formatarTempo";
import { registrarPonto, type TipoPonto } from "./actions";

const STORAGE_KEY = "cronometro:v1";

type Salvo = { acumulado: number; inicio: number | null; voltas: number[] };

export default function Home() {
  // Tempo já acumulado (ms) + timestamp de quando o ciclo atual começou (null = parado).
  const [acumulado, setAcumulado] = useState(0);
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const [voltas, setVoltas] = useState<number[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const rodando = inicio !== null;
  const decorridoMs = acumulado + (inicio !== null ? agora - inicio : 0);

  // Restaura do localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw) as Salvo;
        setAcumulado(s.acumulado ?? 0);
        setInicio(s.inicio ?? null);
        setVoltas(s.voltas ?? []);
        setAgora(Date.now());
      }
    } catch {}
    setCarregado(true);
  }, []);

  // Persiste
  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ acumulado, inicio, voltas } satisfies Salvo),
      );
    } catch {}
  }, [acumulado, inicio, voltas, carregado]);

  // Tick: só atualiza a exibição; o valor real vem de Date.now() (sem drift).
  useEffect(() => {
    if (!rodando) return;
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, [rodando]);

  const alternar = useCallback(async () => {
    if (salvando) return;
    const tipo: TipoPonto =
      inicio !== null ? "pausa" : acumulado > 0 ? "retomada" : "inicio";
    setSalvando(true);
    setErro(null);
    const res = await registrarPonto(tipo);
    setSalvando(false);
    if (!res.ok) return setErro(res.erro);

    const t = Date.now();
    setAgora(t);
    if (inicio !== null) {
      setAcumulado((a) => a + (t - inicio));
      setInicio(null);
    } else {
      setInicio(t);
    }
  }, [inicio, acumulado, salvando]);

  const finalizar = useCallback(async () => {
    if (salvando || (inicio === null && acumulado === 0)) return;
    setSalvando(true);
    setErro(null);
    const res = await registrarPonto("fim");
    setSalvando(false);
    if (!res.ok) return setErro(res.erro);

    setAcumulado(0);
    setInicio(null);
    setVoltas([]);
  }, [inicio, acumulado, salvando]);

  const marcarVolta = useCallback(() => {
    if (inicio === null) return;
    setVoltas((v) => [...v, acumulado + (Date.now() - inicio)]);
  }, [acumulado, inicio]);

  // Atalhos: Espaço = iniciar/pausar, L = volta
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      if (e.code === "Space") {
        if (el.closest("button")) return; // o próprio botão já trata
        e.preventDefault();
        alternar();
      } else if (e.key.toLowerCase() === "l") {
        marcarVolta();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [alternar, marcarVolta]);

  const segundos = Math.floor(decorridoMs / 1000);

  const btnBase =
    "cursor-pointer rounded-lg px-6 py-2.5 font-semibold transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex min-h-screen items-center justify-center bg-black p-5">
      <div className="w-full max-w-md rounded-xl border border-white/30 bg-white/10 p-8 text-white">
        <p
          role="timer"
          aria-live="off"
          aria-label={`Tempo decorrido: ${formatarTempo(segundos)}`}
          className="text-center font-mono text-6xl tabular-nums text-white"
        >
          {formatarTempo(segundos)}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={alternar}
            disabled={salvando}
            aria-keyshortcuts="Space"
            className={`${btnBase} bg-brand text-black hover:brightness-110`}
          >
            {rodando ? "Pausar trabalho" : segundos > 0 ? "Retomar trabalho" : "Iniciar trabalho"}
          </button>

          <button
            type="button"
            onClick={marcarVolta}
            disabled={!rodando}
            aria-keyshortcuts="L"
            className={`${btnBase} border border-white/40 text-white hover:border-brand hover:text-brand`}
          >
            Volta
          </button>

          <button
            type="button"
            onClick={finalizar}
            disabled={salvando || (!rodando && segundos === 0)}
            className={`${btnBase} border border-white/40 text-white hover:border-brand hover:text-brand`}
          >
            Finalizar trabalho
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-white/60">
          Espaço: iniciar/pausar · L: volta
        </p>

        {erro && (
          <p role="alert" className="mt-3 text-center text-sm text-red-400">
            {erro}
          </p>
        )}

        {voltas.length > 0 && (
          <ol
            aria-label="Voltas"
            className="mt-6 max-h-48 space-y-1 overflow-y-auto border-t border-white/20 pt-4 font-mono text-sm tabular-nums"
          >
            {voltas
              .map((total, i) => ({
                n: i + 1,
                total,
                parcial: total - (voltas[i - 1] ?? 0),
              }))
              .reverse()
              .map(({ n, total, parcial }) => (
                <li key={n} className="flex justify-between text-white/90">
                  <span>Volta {n}</span>
                  <span>+{formatarTempo(parcial / 1000)}</span>
                  <span>{formatarTempo(total / 1000)}</span>
                </li>
              ))}
          </ol>
        )}
      </div>
    </div>
  );
}
