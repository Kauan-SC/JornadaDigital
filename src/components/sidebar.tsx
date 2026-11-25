"use client";

import { useEffect, useState, type PropsWithChildren } from "react";
import { Button, IconButton } from "@radix-ui/themes";
import { X as CloseIcon, Menu02 } from "@untitledui/icons";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import logo from "@/assets/logo/matte.png";

/**
 * Header mobile com botão que abre o menu lateral (drawer).
 * Visível apenas abaixo do breakpoint `lg`.
 */
export const MobileNavigationHeader = ({ children }: PropsWithChildren) => {
    const [aberto, setAberto] = useState(false);

    // Fecha com Esc
    useEffect(() => {
        if (!aberto) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setAberto(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [aberto]);

    return (
        <>
            <header className="flex h-14 items-center justify-between border-b border-white/20 bg-black p-3 pl-4 text-white lg:hidden">
                <Image src={logo} alt="Matte" className="h-8 w-auto" priority />
                <IconButton
                    variant="ghost"
                    color="gray"
                    aria-label={aberto ? "Fechar menu de navegação" : "Abrir menu de navegação"}
                    aria-expanded={aberto}
                    aria-controls="menu-mobile"
                    onClick={() => setAberto((v) => !v)}
                >
                    <Menu02 className="size-6" />
                </IconButton>
            </header>

            <div
                className={clsx(
                    "fixed inset-0 z-50 lg:hidden",
                    aberto ? "visible" : "invisible pointer-events-none",
                )}
            >
                {/* Overlay */}
                <div
                    aria-hidden="true"
                    onClick={() => setAberto(false)}
                    className={clsx(
                        "absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity duration-300",
                        aberto ? "opacity-100" : "opacity-0",
                    )}
                />

                {/* Drawer */}
                <aside
                    id="menu-mobile"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu de navegação"
                    className={clsx(
                        "absolute inset-y-0 left-0 h-dvh w-full max-w-72 transition-transform duration-300 ease-in-out",
                        aberto ? "translate-x-0" : "-translate-x-full",
                    )}
                >
                    {children}
                </aside>

                <IconButton
                    variant="ghost"
                    color="gray"
                    aria-label="Fechar menu de navegação"
                    onClick={() => setAberto(false)}
                    className={clsx("!fixed top-2.5 right-3", !aberto && "hidden")}
                >
                    <CloseIcon className="size-6" />
                </IconButton>
            </div>
        </>
    );
};

const links = [
    { href: "/home", label: "Ponto" },
    { href: "/dashboard", label: "Dashboard" },
];

/** Conteúdo do menu: logo, links e botão de sair. */
const SidebarContent = ({ className }: { className?: string }) => {
    const pathname = usePathname();

    return (
        <div className={clsx("flex h-full flex-col bg-black p-4 text-white", className)}>
            <Image src={logo} alt="Matte" className="mb-6 h-10 w-auto self-start" />
            <nav aria-label="Navegação principal" className="flex flex-1 flex-col gap-1">
                {links.map(({ href, label }) => (
                    <Button
                        key={href}
                        asChild
                        size="3"
                        variant={pathname === href ? "soft" : "ghost"}
                        color={pathname === href ? undefined : "gray"}
                        className="justify-start"
                    >
                        <Link href={href} aria-current={pathname === href ? "page" : undefined}>
                            {label}
                        </Link>
                    </Button>
                ))}
            </nav>
            <LogoutButton />
        </div>
    );
};

/** Sidebar fixa no desktop e drawer no mobile. */
export const Sidebar = () => (
    <>
        <MobileNavigationHeader>
            <SidebarContent className="border-r border-white/20" />
        </MobileNavigationHeader>
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/20 lg:block">
            <SidebarContent />
        </aside>
    </>
);
