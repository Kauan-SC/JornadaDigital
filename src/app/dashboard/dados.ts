import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  estadoAtual,
  segundosPorDia,
  ultimosDias,
  type DiaResumo,
  type Estado,
  type RegistroPonto,
} from "@/lib/pontos";

const JANELA_DIAS = 30;

export type ResumoDashboard = {
  registros: RegistroPonto[];
  dias: DiaResumo[];
  hojeSegundos: number;
  semanaSegundos: number;
  diasTrabalhados: number;
  estado: Estado;
};

export async function carregarResumo(
  funcionarioId: string | number,
): Promise<ResumoDashboard | null> {
  const agora = Date.now();
  // Margem de 1 dia para pegar um trecho que começou antes da janela.
  const desde = new Date(agora - (JANELA_DIAS + 1) * 24 * 3600_000).toISOString();

  const { data, error } = await createAdminClient()
    .from("Registro_pontos")
    .select("tipo, data_hora")
    .eq("funcionario_id", funcionarioId)
    .gte("data_hora", desde)
    .order("data_hora", { ascending: true });

  if (error) return null;

  const registros = (data ?? []) as RegistroPonto[];
  const porDia = segundosPorDia(registros, agora);
  const dias = ultimosDias(porDia, agora, 7);
  const dias30 = ultimosDias(porDia, agora, JANELA_DIAS);

  return {
    registros,
    dias,
    hojeSegundos: dias[dias.length - 1].segundos,
    semanaSegundos: dias.reduce((s, d) => s + d.segundos, 0),
    diasTrabalhados: dias30.filter((d) => d.segundos > 0).length,
    estado: estadoAtual(registros),
  };
}
