"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fadeIn } from "@/lib/motion";

const NAV_LINKS = [
  { href: "#portfolio", label: "Portfólio" },
  { href: "#solucoes", label: "Soluções" },
  { href: "#tech", label: "Tech" },
  { href: "#contato", label: "Contato" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);

  return (
    <motion.header
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className="sticky top-0 z-50 flex items-center justify-between border-b border-white/5 bg-background/80 px-6 py-4 backdrop-blur-xl md:px-10 md:py-5 lg:px-16"
    >
      <a
        href="#topo"
        className="relative inline-flex h-8 w-[148px] items-center md:h-9 md:w-[168px]"
        aria-label="OrigemLabs — início"
        onMouseEnter={() => setLogoHovered(true)}
        onMouseLeave={() => setLogoHovered(false)}
        onFocus={() => setLogoHovered(true)}
        onBlur={() => setLogoHovered(false)}
      >
        <Image
          src="/img/labs_01.svg"
          alt="OrigemLabs"
          width={168}
          height={53}
          priority
          className={`absolute inset-0 h-full w-full object-contain object-left transition-opacity duration-300 ${logoHovered ? "opacity-0" : "opacity-100"}`}
        />
        <Image
          src="/img/labs_02.svg"
          alt=""
          width={168}
          height={53}
          aria-hidden
          className={`absolute inset-0 h-full w-full object-contain object-left transition-opacity duration-300 ${logoHovered ? "opacity-100" : "opacity-0"}`}
        />
      </a>

      <nav className="hidden items-center gap-8 md:flex">
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="text-sm text-muted transition-colors hover:text-foreground"
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <a
          href="#contato"
          className="hidden rounded-sm border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-background sm:inline-flex"
        >
          Iniciar projeto
        </a>

        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 w-10 items-center justify-center border border-white/10 text-foreground md:hidden"
        >
          <span className="sr-only">Menu</span>
          <span className="flex flex-col gap-1.5">
            <span
              className={`block h-px w-5 bg-current transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`}
            />
            <span
              className={`block h-px w-5 bg-current transition-opacity ${open ? "opacity-0" : ""}`}
            />
            <span
              className={`block h-px w-5 bg-current transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`}
            />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full right-6 left-6 z-50 flex flex-col gap-1 border border-white/10 bg-background/95 p-4 backdrop-blur-xl md:hidden"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="px-3 py-3 text-sm text-foreground/90 transition-colors hover:text-accent"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contato"
              onClick={() => setOpen(false)}
              className="mt-2 bg-accent px-3 py-3 text-center text-sm font-semibold text-background"
            >
              Iniciar projeto
            </a>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
