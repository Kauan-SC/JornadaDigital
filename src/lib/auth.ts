import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: "/",
    error: "/",
  },
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const email = credentials.email.trim().toLowerCase();

        // 1) Valida e-mail/senha no Supabase Auth
        const anon = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
          { auth: { persistSession: false, autoRefreshToken: false } },
        );
        const { data, error } = await anon.auth.signInWithPassword({
          email,
          password: credentials.password,
        });
        if (error || !data.user) {
          console.log("[auth] Supabase Auth falhou:", error?.message);
          return null;
        }

        // 2) Só entra quem está cadastrado na tabela Funcionarios
        const admin = createAdminClient();
        const { data: func, error: funcError } = await admin
          .from("Funcionarios")
          .select("*")
          .eq("email", email)
          .maybeSingle();
        if (funcError) console.log("[auth] Erro lendo Funcionarios:", funcError.message);
        if (!func) {
          console.log("[auth] E-mail não encontrado em Funcionarios:", email);
          return null;
        }

        return {
          id: String(func.id),
          name: func.nome ?? email,
          email,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      console.log("[auth] jwt callback, user:", !!user);
      if (user) token.funcionarioId = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.funcionarioId = token.funcionarioId as string;
      return session;
    },
  },
};
