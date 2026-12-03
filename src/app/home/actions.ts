"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PontoService } from "@/server/PontoService";
import type { TipoPonto } from "@/lib/pontos";

export type { TipoPonto };

export async function registrarPonto(
  tipo: TipoPonto,
): Promise<{ ok: true } | { ok: false; erro: string }> {
  const session = await getServerSession(authOptions);
  const resultado = await new PontoService().registrar(session?.user?.funcionarioId, tipo);
  // O dashboard lê desta mesma tabela: força a atualização dele.
  if (resultado.ok) revalidatePath("/dashboard");
  return resultado;
}
