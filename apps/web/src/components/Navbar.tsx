"use client";

import { motion } from "framer-motion";
import { Video, Cloud, Crosshair, SlidersHorizontal, Info, Search } from "lucide-react";
import type { AppMode } from "@/lib/types";

export function Navbar({
  mode,
  onModeChange,
  onNearMe,
}: {
  mode: AppMode;
  onModeChange: (m: AppMode) => void;
  onNearMe: () => void;
}) {
  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 pt-4">
      <div className="glass glass-card mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <div className="whitespace-nowrap">
          <span className="text-lg font-semibold tracking-[0.15em]">HANZ</span>{" "}
          <span className="text-lg font-light tracking-[0.15em] text-[var(--gray-6)]">
            CCTV
          </span>
        </div>

        <nav className="glass glass-pill relative flex p-1">
          {(["cameras", "weather"] as const).map((m) => (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              className="relative z-10 flex items-center gap-2 rounded-full px-4 py-1.5 text-sm transition-colors duration-200"
              style={{ color: mode === m ? "var(--bg)" : "var(--gray-6)" }}
            >
              {mode === m && (
                <motion.span
                  layoutId="mode-indicator"
                  className="absolute inset-0 -z-10 rounded-full bg-white"
                  transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                />
              )}
              {m === "cameras" ? <Video size={16} /> : <Cloud size={16} />}
              {m === "cameras" ? "Cameras" : "Weather"}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {mode === "cameras" && (
            <div className="glass glass-pill flex items-center gap-2 px-3 py-1.5">
              <Search size={15} className="text-[var(--gray-5)]" />
              <input
                placeholder="Search cameras…"
                className="w-40 bg-transparent text-sm outline-none placeholder:text-[var(--gray-5)]"
              />
            </div>
          )}
          <button
            onClick={onNearMe}
            aria-label="Near me"
            className="glass glass-button glass-lift p-2"
          >
            <Crosshair size={16} />
          </button>
          <button aria-label="Filters" className="glass glass-button glass-lift p-2">
            <SlidersHorizontal size={16} />
          </button>
          <button aria-label="About" className="glass glass-button glass-lift p-2">
            <Info size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
