import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { RegistroPonto, TipoPonto } from "@/lib/pontos";

/** Acesso à tabela Registro_pontos (única classe que conhece esse schema). */
export class RegistroPontoRepository {
  private static readonly TABELA = "Registro_pontos";

  async inserir(
    funcionarioId: string | number,
    tipo: TipoPonto,
    dataHora: Date = new Date(),
  ): Promise<boolean> {
    const { error } = await createAdminClient()
      .from(RegistroPontoRepository.TABELA)
      .insert({
        funcionario_id: funcionarioId,
        tipo,
        data_hora: dataHora.toISOString(),
      });
    return !error;
  }

  /** Marcações a partir de `desde`, da mais antiga para a mais recente. `null` em caso de erro. */
  async listarDesde(
    funcionarioId: string | number,
    desde: Date,
  ): Promise<RegistroPonto[] | null> {
    const { data, error } = await createAdminClient()
      .from(RegistroPontoRepository.TABELA)
      .select("tipo, data_hora")
      .eq("funcionario_id", funcionarioId)
      .gte("data_hora", desde.toISOString())
      .order("data_hora", { ascending: true });
    if (error) return null;
    return (data ?? []) as RegistroPonto[];
  }
}
