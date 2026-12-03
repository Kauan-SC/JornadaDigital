import "server-only";
import { Jornada, type ResumoDashboard } from "@/domain/Jornada";
import { TIPOS_PONTO, type TipoPonto } from "@/lib/pontos";
import { RegistroPontoRepository } from "./RegistroPontoRepository";

export type Resultado = { ok: true } | { ok: false; erro: string };

/** Casos de uso de ponto: registrar uma marcação e montar o resumo do dashboard. */
export class PontoService {
  constructor(private readonly repo: RegistroPontoRepository = new RegistroPontoRepository()) {}

  async registrar(
    funcionarioId: string | number | undefined,
    tipo: TipoPonto,
  ): Promise<Resultado> {
    if (!funcionarioId) return { ok: false, erro: "Sessão expirada." };
    if (!TIPOS_PONTO.includes(tipo)) return { ok: false, erro: "Tipo inválido." };

    const salvo = await this.repo.inserir(funcionarioId, tipo);
    return salvo ? { ok: true } : { ok: false, erro: "Não foi possível salvar o ponto." };
  }

  async carregarResumo(funcionarioId: string | number): Promise<ResumoDashboard | null> {
    const agora = Date.now();
    // Margem de 1 dia para pegar um trecho que começou antes da janela.
    const desde = new Date(agora - (Jornada.JANELA_DIAS + 1) * 24 * 3600_000);

    const registros = await this.repo.listarDesde(funcionarioId, desde);
    if (!registros) return null;
    return new Jornada(registros).resumo(agora);
  }
}
