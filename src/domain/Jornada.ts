import {
  estadoAtual,
  segundosPorDia,
  ultimosDias,
  type DiaResumo,
  type Estado,
  type RegistroPonto,
} from "@/lib/pontos";

export type ResumoDashboard = {
  registros: RegistroPonto[];
  dias: DiaResumo[];
  hojeSegundos: number;
  semanaSegundos: number;
  diasTrabalhados: number;
  estado: Estado;
};

/**
 * Entidade de domínio: o conjunto de marcações de ponto de um funcionário.
 * Concentra as regras de negócio (estado atual, horas por dia, resumo)
 * sem depender de banco de dados ou de framework.
 */
export class Jornada {
  static readonly JANELA_DIAS = 30;
  static readonly DIAS_SEMANA = 7;

  constructor(private readonly registros: readonly RegistroPonto[]) {}

  get marcacoes(): RegistroPonto[] {
    return [...this.registros];
  }

  estado(): Estado {
    return estadoAtual([...this.registros]);
  }

  segundosPorDia(agora: number): Map<string, number> {
    return segundosPorDia([...this.registros], agora);
  }

  resumo(agora: number = Date.now()): ResumoDashboard {
    const porDia = this.segundosPorDia(agora);
    const dias = ultimosDias(porDia, agora, Jornada.DIAS_SEMANA);
    const dias30 = ultimosDias(porDia, agora, Jornada.JANELA_DIAS);

    return {
      registros: this.marcacoes,
      dias,
      hojeSegundos: dias[dias.length - 1].segundos,
      semanaSegundos: dias.reduce((s, d) => s + d.segundos, 0),
      diasTrabalhados: dias30.filter((d) => d.segundos > 0).length,
      estado: this.estado(),
    };
  }
}
