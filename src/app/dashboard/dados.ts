import "server-only";
import { PontoService } from "@/server/PontoService";

export type { ResumoDashboard } from "@/domain/Jornada";

export function carregarResumo(funcionarioId: string | number) {
  return new PontoService().carregarResumo(funcionarioId);
}
