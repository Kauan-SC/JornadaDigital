"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Card, Flex, Separator, Text } from "@radix-ui/themes";
import { formatarTempo } from "@/lib/formatarTempo";
import { Sidebar } from "@/components/sidebar";
import Navbar from "@/components/navbar";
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

  // Atalhos: Espaço = iniciar/pausar, A = anotar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      if (e.code === "Space") {
        if (el.closest("button")) return; // o próprio botão já trata
        e.preventDefault();
        alternar();
      } else if (e.key.toLowerCase() === "a") {
        marcarVolta();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [alternar, marcarVolta]);

  const segundos = Math.floor(decorridoMs / 1000);

  return (
    <div className="min-h-screen bg-black">
      <Sidebar />
      <div className="lg:ml-64">
      <Navbar titulo="Ponto" />
      <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-5">
      <Card size="4" className="w-full max-w-md">
        <Text
          as="p"
          role="timer"
          aria-live="off"
          aria-label={`Tempo decorrido: ${formatarTempo(segundos)}`}
          align="center"
          className="font-mono text-6xl tabular-nums"
        >
          {formatarTempo(segundos)}
        </Text>

        <Flex wrap="wrap" justify="center" gap="3" mt="6">
          <Button
            size="3"
            onClick={alternar}
            disabled={salvando}
            aria-keyshortcuts="Space"
          >
            {rodando ? "Pausar trabalho" : segundos > 0 ? "Retomar trabalho" : "Iniciar trabalho"}
          </Button>

          <Button
            size="3"
            variant="outline"
            onClick={marcarVolta}
            disabled={!rodando}
            aria-keyshortcuts="A"
          >
            Anotar
          </Button>

          <Button
            size="3"
            variant="outline"
            onClick={finalizar}
            disabled={salvando || (!rodando && segundos === 0)}
          >
            Finalizar trabalho
          </Button>
        </Flex>

        <Text as="p" size="1" color="gray" align="center" mt="4">
          Espaço: iniciar/pausar · A: anotar
        </Text>

        {erro && (
          <Text as="p" role="alert" size="2" color="red" align="center" mt="3">
            {erro}
          </Text>
        )}

        {voltas.length > 0 && (
          <>
            <Separator size="4" my="4" />
            <ol
              aria-label="Anotações"
              className="max-h-48 space-y-1 overflow-y-auto font-mono text-sm tabular-nums"
            >
              {voltas
                .map((total, i) => ({
                  n: i + 1,
                  total,
                  parcial: total - (voltas[i - 1] ?? 0),
                }))
                .reverse()
                .map(({ n, total, parcial }) => (
                  <li key={n} className="flex justify-between">
                    <span>Anotação {n}</span>
                    <span>+{formatarTempo(parcial / 1000)}</span>
                    <span>{formatarTempo(total / 1000)}</span>
                  </li>
                ))}
            </ol>
          </>
        )}
      </Card>
      </main>
      </div>
    </div>
  );
}
