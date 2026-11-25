"use server";

import { getServerSession } from "next-auth";
import { createClient } from "@supabase/supabase-js";
import { authOptions } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

type Resultado = { ok: true } | { ok: false; erro: string };

/** Confere a senha atual no Supabase Auth e devolve o id do usuário de auth. */
async function validarSenhaAtual(email: string, senha: string) {
  const anon = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await anon.auth.signInWithPassword({ email, password: senha });
  return error || !data.user ? null : data.user.id;
}

export async function alterarEmail(novoEmail: string, senhaAtual: string): Promise<Resultado> {
  const session = await getServerSession(authOptions);
  const emailAtual = session?.user?.email;
  const funcionarioId = session?.user?.funcionarioId;
  if (!emailAtual || !funcionarioId) return { ok: false, erro: "Sessão expirada." };

  const email = novoEmail.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, erro: "E-mail inválido." };
  if (email === emailAtual.toLowerCase()) return { ok: false, erro: "Esse já é o seu e-mail." };

  const authId = await validarSenhaAtual(emailAtual, senhaAtual);
  if (!authId) return { ok: false, erro: "Senha atual incorreta." };

  const admin = createAdminClient();
  const { error: authError } = await admin.auth.admin.updateUserById(authId, {
    email,
    email_confirm: true,
  });
  if (authError) return { ok: false, erro: "Não foi possível alterar o e-mail." };

  const { error: dbError } = await admin
    .from("Funcionarios")
    .update({ email })
    .eq("id", funcionarioId);
  if (dbError) {
    // Desfaz para não deixar Auth e Funcionarios divergentes
    await admin.auth.admin.updateUserById(authId, { email: emailAtual, email_confirm: true });
    return { ok: false, erro: "Não foi possível alterar o e-mail." };
  }
  return { ok: true };
}

export async function alterarSenha(senhaAtual: string, novaSenha: string): Promise<Resultado> {
  const session = await getServerSession(authOptions);
  const emailAtual = session?.user?.email;
  if (!emailAtual) return { ok: false, erro: "Sessão expirada." };
  if (novaSenha.length < 6) return { ok: false, erro: "A nova senha deve ter ao menos 6 caracteres." };

  const authId = await validarSenhaAtual(emailAtual, senhaAtual);
  if (!authId) return { ok: false, erro: "Senha atual incorreta." };

  const { error } = await createAdminClient().auth.admin.updateUserById(authId, {
    password: novaSenha,
  });
  if (error) return { ok: false, erro: "Não foi possível alterar a senha." };
  return { ok: true };
}
