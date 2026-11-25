"use client";

import { useState, type FormEvent } from "react";
import { Button, TextField } from "@radix-ui/themes";
import { signOut } from "next-auth/react";
import { UserCircle } from "@untitledui/icons";
import { Sidebar } from "@/components/sidebar";
import Navbar from "@/components/navbar";
import { alterarEmail, alterarSenha } from "./actions";

type ProfileViewProps = {
  nome: string;
  email: string;
  funcionarioId?: string;
};

type Msg = { tipo: "ok" | "erro"; texto: string } | null;

const Mensagem = ({ msg }: { msg: Msg }) =>
  msg && (
    <p
      role={msg.tipo === "erro" ? "alert" : "status"}
      className={`text-sm ${msg.tipo === "erro" ? "text-red-400" : "text-green-400"}`}
    >
      {msg.texto}
    </p>
  );

/** Troca de e-mail e senha; ambas exigem a senha atual. */
function FormAlterar({ titulo, tipo }: { titulo: string; tipo: "email" | "senha" }) {
  const [novo, setNovo] = useState("");
  const [senhaAtual, setSenhaAtual] = useState("");
  const [msg, setMsg] = useState<Msg>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    setEnviando(true);
    const res =
      tipo === "email" ? await alterarEmail(novo, senhaAtual) : await alterarSenha(senhaAtual, novo);
    setEnviando(false);

    if (!res.ok) return setMsg({ tipo: "erro", texto: res.erro });
    setMsg({ tipo: "ok", texto: "Alterado! Entre novamente para continuar." });
    setTimeout(() => signOut({ callbackUrl: "/" }), 1500);
  }

  return (
    <form onSubmit={enviar} className="space-y-3 border-t border-white/20 pt-6">
      <h3 className="font-semibold">{titulo}</h3>
      <TextField.Root
        type={tipo === "email" ? "email" : "password"}
        required
        value={novo}
        onChange={(e) => setNovo(e.target.value)}
        placeholder={tipo === "email" ? "Novo e-mail" : "Nova senha"}
        autoComplete={tipo === "email" ? "email" : "new-password"}
      />
      <TextField.Root
        type="password"
        required
        value={senhaAtual}
        onChange={(e) => setSenhaAtual(e.target.value)}
        placeholder="Senha atual"
        autoComplete="current-password"
      />
      <Mensagem msg={msg} />
      <Button type="submit" loading={enviando}>
        {enviando ? "Salvando..." : "Salvar"}
      </Button>
    </form>
  );
}

export default function ProfileView({ nome, email, funcionarioId }: ProfileViewProps) {
  const campos = [
    { label: "Nome", valor: nome },
    { label: "E-mail", valor: email },
    { label: "ID do funcionário", valor: funcionarioId },
  ];

  return (
    <div className="min-h-screen bg-black">
      <Sidebar />
      <div className="lg:ml-64">
        <Navbar titulo="Perfil" />
        <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-5">
          <div className="w-full max-w-md space-y-6 rounded-xl border border-white/30 bg-white/10 p-8 text-white">
            <div className="flex flex-col items-center gap-3">
              <UserCircle aria-hidden="true" className="size-20 text-brand" />
              <h2 className="text-center text-xl font-semibold">{nome || "Sem nome"}</h2>
            </div>

            <dl className="space-y-4 border-t border-white/20 pt-6">
              {campos.map(({ label, valor }) => (
                <div key={label}>
                  <dt className="text-xs text-white/60">{label}</dt>
                  <dd className="break-words font-medium">{valor || "—"}</dd>
                </div>
              ))}
            </dl>

            <FormAlterar titulo="Alterar e-mail" tipo="email" />
            <FormAlterar titulo="Alterar senha" tipo="senha" />
          </div>
        </main>
      </div>
    </div>
  );
}
