import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { cookies } from "next/headers";
import Home from "./home";

async function AuthGate() {
  const session = await getServerSession(authOptions);
  console.log("[home] cookies:", (await cookies()).getAll().map((c) => c.name), "session:", !!session);
  if (!session) redirect("/login");
  return <Home />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<p>Carregando...</p>}>
      <AuthGate />
    </Suspense>
  );
}
