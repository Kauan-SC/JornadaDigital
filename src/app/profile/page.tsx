import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import ProfileView from "./profile";

async function AuthGate() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/");

  const { name, email, funcionarioId } = session.user;
  return <ProfileView nome={name ?? ""} email={email ?? ""} funcionarioId={funcionarioId} />;
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<p className="p-5 text-white">Carregando...</p>}>
      <AuthGate />
    </Suspense>
  );
}
