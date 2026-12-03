"use client";

import Link from "next/link";
import { Building07 } from "@untitledui/icons";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Badge, Button, Card, Flex, Separator, Text } from "@radix-ui/themes";
import { formatarTempo } from "@/lib/formatarTempo";
import { Sidebar } from "@/components/sidebar";
import Navbar from "@/components/navbar";
import { registrarPonto, type TipoPonto } from "./actions";

const STORAGE_KEY = "cronometro:v1";

type Salvo = { acumulado: number; inicio: number | null; voltas: number[] };

const semAssinatura = () => () => {};

/** false no servidor / 1ª renderização, true no navegador (sem setState em effect). */
function useMontado() {
  return useSyncExternalStore(semAssinatura, () => true, () => false);
}

function lerSalvo(): Salvo | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Salvo) : null;
  } catch {
    return null;
  }
}

function Cronometro() {
  // Só monta no navegador (ver Home), então pode ler o localStorage direto.
  const [salvo] = useState(lerSalvo);
  // Tempo já acumulado (ms) + timestamp de quando o ciclo atual começou (null = parado).
  const [acumulado, setAcumulado] = useState(salvo?.acumulado ?? 0);
  const [inicio, setInicio] = useState<number | null>(salvo?.inicio ?? null);
  const [agora, setAgora] = useState(() => Date.now());
  const [voltas, setVoltas] = useState<number[]>(salvo?.voltas ?? []);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const rodando = inicio !== null;
  const decorridoMs = acumulado + (inicio !== null ? agora - inicio : 0);

  // Persiste
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ acumulado, inicio, voltas } satisfies Salvo),
      );
    } catch {}
  }, [acumulado, inicio, voltas]);

  // Tick: só atualiza a exibição; o valor real vem de Date.now() (sem drift).
  useEffect(() => {
    if (!rodando) return;
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, [rodando]);

  // Notificação temporária (some sozinha após 3s)
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(null), 3000);
    return () => clearTimeout(id);
  }, [aviso]);

  const alternar = useCallback(async () => {
    if (salvando) return;
    const tipo: TipoPonto =
      inicio !== null ? "pausa" : acumulado > 0 ? "retomada" : "inicio";
    setSalvando(true);
    setErro(null);
    const res = await registrarPonto(tipo);
    setSalvando(false);
    if (!res.ok) return setErro(res.erro);
    setAviso(
      tipo === "pausa"
        ? "Pausa salva!"
        : tipo === "retomada"
          ? "Trabalho retomado!"
          : "Ponto iniciado e salvo!",
    );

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
    setAviso("Trabalho finalizado e salvo!");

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
      <Card size="4" className="w-full max-w-md">
        <Flex justify="center" mb="4">
          <Badge size="2" color={rodando ? "green" : segundos > 0 ? "amber" : "gray"}>
            {rodando ? "Em andamento" : segundos > 0 ? "Em pausa" : "Parado"}
          </Badge>
        </Flex>
        <Text
          as="p"
          role="timer"
          aria-live="off"
          aria-label={`Tempo decorrido: ${formatarTempo(segundos)}`}
          align="center"
          className="font-mono text-7xl font-medium tabular-nums"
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

        <Flex justify="center" mt="4">
          <Button asChild size="3" variant="soft">
            <Link href="/jogo">
              <Building07 aria-hidden="true" className="size-4" />
              Entrar no escritório
            </Link>
          </Button>
        </Flex>

        {aviso && (
          <div
            role="status"
            aria-live="polite"
            className="fixed right-5 top-5 z-50 rounded-md border border-green-500/40 bg-green-950 px-4 py-3 text-sm text-green-200 shadow-lg"
          >
            ✓ {aviso}
          </div>
        )}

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
  );
}

export default function Home() {
  const montado = useMontado();
  return (
    <div className="min-h-screen bg-black">
      <Sidebar />
      <div className="lg:ml-64">
        <Navbar titulo="Ponto" />
        <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-5">
          {montado ? (
            <Cronometro />
          ) : (
            <Card size="4" className="h-72 w-full max-w-md" aria-busy="true" />
          )}
        </main>
      </div>
    </div>
  );
}
