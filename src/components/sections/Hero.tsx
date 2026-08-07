"use client";

import { motion } from "framer-motion";
import { fadeInScale, staggerContainer } from "@/lib/motion";

export function Hero() {
  return (
    <section
      id="topo"
      className="relative z-10 flex min-h-[calc(100svh-5.5rem)] flex-col items-center justify-center px-6 pb-24 text-center md:px-10"
    >
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mx-auto flex max-w-4xl flex-col items-center"
      >
        <motion.p
          variants={fadeInScale}
          className="font-display mb-8 text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl"
        >
          Origem
          <span className="text-accent">Labs</span>
        </motion.p>

        <motion.h1
          variants={fadeInScale}
          className="font-display max-w-3xl text-balance text-2xl font-medium leading-snug tracking-tight text-foreground/95 sm:text-3xl md:text-4xl md:leading-tight"
        >
          Criamos o código que impulsiona sistemas e dá vida a universos
          digitais.
        </motion.h1>

        <motion.p
          variants={fadeInScale}
          className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg"
        >
          Engenharia de sistemas e desenvolvimento web de alta performance para
          produtos que exigem precisão, escala e presença.
        </motion.p>

        <motion.div
          variants={fadeInScale}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
          <a
            href="#contato"
            className="inline-flex min-w-[180px] items-center justify-center bg-accent px-7 py-3.5 text-sm font-semibold tracking-wide text-background transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
          >
            Fale conosco
          </a>
          <a
            href="#solucoes"
            className="inline-flex min-w-[180px] items-center justify-center border border-border px-7 py-3.5 text-sm font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
          >
            Ver soluções
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span className="text-[10px] uppercase tracking-[0.25em] text-muted">
          Scroll
        </span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="h-8 w-px bg-gradient-to-b from-accent to-transparent"
        />
      </motion.div>
    </section>
  );
}
