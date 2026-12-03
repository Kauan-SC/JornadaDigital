import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Resultado } from "./PontoService";

/** Casos de uso da conta do funcionário (perfil): trocar e-mail e senha. */
export class ContaService {
  private static readonly SENHA_MIN = 6;

  /** Confere a senha atual no Supabase Auth e devolve o id do usuário de auth. */
  private async validarSenhaAtual(email: string, senha: string): Promise<string | null> {
    const anon = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data, error } = await anon.auth.signInWithPassword({ email, password: senha });
    return error || !data.user ? null : data.user.id;
  }

  async alterarEmail(
    emailAtual: string | null | undefined,
    funcionarioId: string | number | undefined,
    novoEmail: string,
    senhaAtual: string,
  ): Promise<Resultado> {
    if (!emailAtual || !funcionarioId) return { ok: false, erro: "Sessão expirada." };

    const email = novoEmail.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, erro: "E-mail inválido." };
    if (email === emailAtual.toLowerCase()) return { ok: false, erro: "Esse já é o seu e-mail." };

    const authId = await this.validarSenhaAtual(emailAtual, senhaAtual);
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

  async alterarSenha(
    emailAtual: string | null | undefined,
    senhaAtual: string,
    novaSenha: string,
  ): Promise<Resultado> {
    if (!emailAtual) return { ok: false, erro: "Sessão expirada." };
    if (novaSenha.length < ContaService.SENHA_MIN)
      return { ok: false, erro: "A nova senha deve ter ao menos 6 caracteres." };

    const authId = await this.validarSenhaAtual(emailAtual, senhaAtual);
    if (!authId) return { ok: false, erro: "Senha atual incorreta." };

    const { error } = await createAdminClient().auth.admin.updateUserById(authId, {
      password: novaSenha,
    });
    if (error) return { ok: false, erro: "Não foi possível alterar a senha." };
    return { ok: true };
  }
}
