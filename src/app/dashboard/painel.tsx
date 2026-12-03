import { Badge, Card, Flex, Text } from "@radix-ui/themes";
import {
  ROTULO_TIPO,
  formatarHoras,
  type DiaResumo,
  type Estado,
  type RegistroPonto,
} from "@/lib/pontos";

const fmtHora = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

const ESTADOS: Record<
  Estado,
  { texto: string; cor: "green" | "amber" | "gray" | "blue" }
> = {
  trabalhando: { texto: "Trabalhando", cor: "green" },
  pausado: { texto: "Em pausa", cor: "amber" },
  encerrado: { texto: "Encerrado", cor: "gray" },
  "sem-registro": { texto: "Sem registros", cor: "gray" },
};

function Resumo({
  titulo,
  children,
  detalhe,
}: {
  titulo: string;
  children: React.ReactNode;
  detalhe?: string;
}) {
  return (
    <div className="min-w-0 px-5 py-4">
      <Text as="p" size="2" color="gray">
        {titulo}
      </Text>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{children}</div>
      {detalhe && (
        <Text as="p" size="1" color="gray" mt="1">
          {detalhe}
        </Text>
      )}
    </div>
  );
}

function GraficoSemana({ dias }: { dias: DiaResumo[] }) {
  const max = Math.max(...dias.map((d) => d.segundos), 3600);
  return (
    <Card size="3">
      <Text as="p" size="3" weight="bold">
        Horas trabalhadas — últimos 7 dias
      </Text>
      <div
        role="img"
        aria-label={dias
          .map((d) => `${d.rotulo}: ${formatarHoras(d.segundos)}`)
          .join(", ")}
        className="mt-6 flex h-56 items-end gap-3"
      >
        {dias.map((d, i) => {
          const hoje = i === dias.length - 1;
          const pct = (d.segundos / max) * 100;
          return (
            <div key={d.chave} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <Text size="1" color="gray" className="tabular-nums">
                {d.segundos > 0 ? formatarHoras(d.segundos) : ""}
              </Text>
              <div className="flex w-full flex-1 items-end">
                <div
                  className={`w-full rounded-t-md ${hoje ? "bg-[var(--accent-9)]" : "bg-[var(--accent-6)]"}`}
                  style={{ height: `${Math.max(pct, d.segundos > 0 ? 3 : 0)}%` }}
                />
              </div>
              <Text size="1" color={hoje ? undefined : "gray"} weight={hoje ? "bold" : "regular"}>
                {hoje ? "hoje" : d.rotulo}
              </Text>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function Atividades({ registros }: { registros: RegistroPonto[] }) {
  const recentes = [...registros].reverse().slice(0, 8);
  return (
    <Card size="3">
      <Text as="p" size="3" weight="bold">
        Últimos registros
      </Text>
      {recentes.length === 0 ? (
        <Text as="p" size="2" color="gray" mt="4">
          Nenhum ponto registrado ainda. Bata o ponto na aba Ponto.
        </Text>
      ) : (
        <ol className="mt-4 space-y-3">
          {recentes.map((r) => (
            <li key={r.data_hora} className="flex items-center justify-between gap-3">
              <Flex align="center" gap="3">
                <span
                  aria-hidden="true"
                  className={`size-2.5 rounded-full ${
                    r.tipo === "inicio" || r.tipo === "retomada"
                      ? "bg-green-500"
                      : r.tipo === "pausa"
                        ? "bg-amber-500"
                        : "bg-gray-500"
                  }`}
                />
                <Text size="2">{ROTULO_TIPO[r.tipo]}</Text>
              </Flex>
              <Text size="2" color="gray" className="tabular-nums">
                {fmtHora.format(new Date(r.data_hora))}
              </Text>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

export function Painel({
  registros,
  dias,
  hojeSegundos,
  semanaSegundos,
  diasTrabalhados,
  estado,
}: {
  registros: RegistroPonto[];
  dias: DiaResumo[];
  hojeSegundos: number;
  semanaSegundos: number;
  diasTrabalhados: number;
  estado: Estado;
}) {
  const media = diasTrabalhados > 0 ? semanaSegundos / Math.min(diasTrabalhados, 7) : 0;
  const e = ESTADOS[estado];
  return (
    <div className="space-y-5">
      <Card size="1">
        <div className="grid divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4 xl:divide-x">
          <Resumo titulo="Hoje">{formatarHoras(hojeSegundos)}</Resumo>
          <Resumo
            titulo="Últimos 7 dias"
            detalhe={`Média de ${formatarHoras(media)} por dia trabalhado`}
          >
            {formatarHoras(semanaSegundos)}
          </Resumo>
          <Resumo titulo="Dias trabalhados" detalhe="nos últimos 30 dias">
            {diasTrabalhados}
          </Resumo>
          <Resumo titulo="Situação agora">
            <Badge size="3" color={e.cor}>
              {e.texto}
            </Badge>
          </Resumo>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <GraficoSemana dias={dias} />
        </div>
        <Atividades registros={registros} />
      </div>
    </div>
  );
}
