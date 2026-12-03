import type { Metadata } from "next";
import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import PhaserGame from "@/components/game/PhaserGame";

export const metadata: Metadata = { title: "Escritório" };

async function AuthGate() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");
  return <PhaserGame voltarPara="/home" />;
}

export default function JogoPage() {
  return (
    <main className="min-h-screen bg-black">
      <Suspense fallback={<p className="p-5 text-white">Carregando...</p>}>
        <AuthGate />
      </Suspense>
    </main>
  );
}
