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
      className="w-96 max-w-full rounded-lg border border-white/20 bg-white/[0.03] p-8 sm:p-12"
    >
      <Flex direction="column" gap="3">
        <Heading as="h1" size="5" mb="3" align="center">
          Acessar plataforma
        </Heading>

        <label className="flex flex-col gap-1">
          <Text size="2" weight="medium">
            E-mail
          </Text>
          <TextField.Root
            name="email"
            type="email"
            autoComplete="email"
            placeholder="voce@empresa.com"
            required
            size="3"
          />
        </label>

        <label className="flex flex-col gap-1">
          <Text size="2" weight="medium">
            Senha
          </Text>
          <TextField.Root
            name="password"
            type="password"
            autoComplete="current-password"
            required
            size="3"
          />
        </label>

        <Button type="submit" size="3" loading={loading} className="w-full">
          {loading ? "Entrando..." : "Acessar"}
        </Button>

        {erro && (
          <Text role="alert" color="red" size="2" align="center">
            {erro}
          </Text>
        )}
      </Flex>
    </form>
  );
}
