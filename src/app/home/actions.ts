"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export type TipoPonto = "inicio" | "pausa" | "retomada" | "fim";

const TIPOS: TipoPonto[] = ["inicio", "pausa", "retomada", "fim"];

export async function registrarPonto(
  tipo: TipoPonto,
): Promise<{ ok: true } | { ok: false; erro: string }> {
  const session = await getServerSession(authOptions);
  const funcionarioId = session?.user?.funcionarioId;
  if (!funcionarioId) return { ok: false, erro: "Sessão expirada." };
  if (!TIPOS.includes(tipo)) return { ok: false, erro: "Tipo inválido." };

  const { error } = await createAdminClient()
    .from("Registro_pontos")
    .insert({
      funcionario_id: funcionarioId,
      tipo,
      data_hora: new Date().toISOString(),
    });

  if (error) return { ok: false, erro: "Não foi possível salvar o ponto." };
  // O dashboard lê desta mesma tabela: força a atualização dele.
  revalidatePath("/dashboard");
  return { ok: true };
}
