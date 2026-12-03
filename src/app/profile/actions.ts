"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ContaService } from "@/server/ContaService";

export async function alterarEmail(novoEmail: string, senhaAtual: string) {
  const session = await getServerSession(authOptions);
  return new ContaService().alterarEmail(
    session?.user?.email,
    session?.user?.funcionarioId,
    novoEmail,
    senhaAtual,
  );
}

export async function alterarSenha(senhaAtual: string, novaSenha: string) {
  const session = await getServerSession(authOptions);
  return new ContaService().alterarSenha(session?.user?.email, senhaAtual, novaSenha);
}
