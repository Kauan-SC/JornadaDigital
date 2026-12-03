import type { Metadata } from "next";
import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { Sidebar } from "@/components/sidebar";
import Navbar from "@/components/navbar";
import { carregarResumo } from "./dados";
import { Painel } from "./painel";

export const metadata: Metadata = { title: "Dashboard" };

async function DadosDashboard() {
  const session = await getServerSession(authOptions);
  const funcionarioId = session?.user?.funcionarioId;
  if (!funcionarioId) redirect("/");

  const resumo = await carregarResumo(funcionarioId);
  if (!resumo) {
    return (
      <p role="alert" className="p-5 text-red-400">
        Não foi possível carregar os registros de ponto.
      </p>
    );
  }

  return <Painel {...resumo} />;
}

export default function Page() {
  return (
    <div className="min-h-screen bg-black">
      <Sidebar />
      <div className="lg:ml-64">
        <Navbar titulo="Dashboard" />
        <main className="p-5">
          <Suspense fallback={<p className="text-white">Carregando...</p>}>
            <DadosDashboard />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
