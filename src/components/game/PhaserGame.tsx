"use client";

import { ArrowLeft } from "@untitledui/icons";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export default function PhaserGame({ voltarPara = "/home" }: { voltarPara?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    let game: import("phaser").Game | undefined;
    let cancelled = false;

    (async () => {
      const Phaser = await import("phaser");
      const { MapaScene } = await import("./MapaScene");
      if (cancelled || !containerRef.current) return;

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        width: 1280,
        height: 720,
        pixelArt: true,
        physics: { default: "arcade", arcade: { debug: false } },
        scene: [MapaScene],
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      });
    })();

    return () => {
      cancelled = true;
      game?.destroy(true);
    };
  }, []);

  // Esc também sai do jogo.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(voltarPara);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, voltarPara]);

  return (
    <div className="relative w-full h-[90vh]">
      <div ref={containerRef} className="w-full h-full" />
      <button
        type="button"
        onClick={() => router.push(voltarPara)}
        className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-md border border-white/30 bg-black/80 px-4 py-2 text-sm text-white transition-colors duration-150 hover:bg-white/10"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Sair do jogo (Esc)
      </button>
    </div>
  );
}
