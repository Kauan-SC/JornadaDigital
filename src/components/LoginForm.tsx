"use client";

import { Button, Flex, Heading, Text, TextField } from "@radix-ui/themes";
import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(
    searchParams.get("error") ? "E-mail ou senha inválidos." : null,
  );

    async function login(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();
      setErro(null);
      setLoading(true);

      const formData = new FormData(e.currentTarget);

      const res = await signIn("credentials", {
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        redirect: false,
      });

      setLoading(false);
      if (!res || res.error) {
        setErro("E-mail ou senha inválidos.");
        return;
      }
      router.push("/home");
      router.refresh();
    }

  return (
    <form
      onSubmit={login}
      className="bg-gray-300/4 backdrop-blur-md border border-white/30 p-12 rounded-lg w-96 max-w-full"
    >
      <Flex direction="column" align="center" gap="3">
        <Heading as="h2" size="5" mb="3">
          Acessar Plataforma
        </Heading>

        <TextField.Root
          name="email"
          type="email"
          placeholder="E-mail"
          required
          size="3"
          className="w-full"
        />

        <TextField.Root
          name="password"
          type="password"
          placeholder="Senha"
          required
          size="3"
          className="w-full"
        />

        <Button type="submit" size="3" loading={loading} className="w-full">
          {loading ? "Entrando..." : "Acessar"}
        </Button>

        {erro && (
          <Text role="alert" color="red" size="2">
            {erro}
          </Text>
        )}
      </Flex>
    </form>
  );
}
