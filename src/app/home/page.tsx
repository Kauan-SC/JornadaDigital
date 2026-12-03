import type { Metadata } from "next";
import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Home from "./home";

export const metadata: Metadata = { title: "Ponto" };

async function AuthGate() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");
  return <Home />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<p>Carregando...</p>}>
      <AuthGate />
    </Suspense>
  );
}
