"use client";

import { DropdownMenu, Heading, IconButton } from "@radix-ui/themes";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { UserCircle } from "@untitledui/icons";

/**
 * Barra superior (desktop). No mobile o header da sidebar já cumpre esse papel.
 */
export default function Navbar({ titulo }: { titulo: string }) {
  return (
    <header className="hidden h-14 items-center justify-between border-b border-white/20 bg-black px-5 text-white lg:flex">
      <Heading as="h1" size="4">
        {titulo}
      </Heading>

      <DropdownMenu.Root>
        <DropdownMenu.Trigger>
          <IconButton variant="ghost" radius="full" aria-label="Menu da conta">
            <UserCircle className="size-8" />
          </IconButton>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="end">
          <DropdownMenu.Item asChild>
            <Link href="/profile">Perfil</Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={() => signOut({ callbackUrl: "/" })}>
            Sair
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </header>
  );
}
