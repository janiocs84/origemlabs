"use client";

import { motion } from "framer-motion";
import { SOLUTIONS } from "@/data/site";
import { fadeInScale, staggerContainer } from "@/lib/motion";
import { GlassCard, SectionHeading } from "@/components/ui/SectionPrimitives";

export function Solutions() {
  return (
    <section
      id="solucoes"
      className="relative z-10 overflow-hidden bg-background px-6 pt-28 pb-24 md:px-10 md:pt-36 md:pb-32 lg:px-16"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Soluções"
          title="Engenharia que move o negócio"
          description="Do primeiro contato digital à operação em escala — construímos software com precisão técnica e impacto real."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid gap-5 sm:grid-cols-2 lg:gap-6"
        >
          {SOLUTIONS.map((solution) => (
            <motion.div key={solution.id} variants={fadeInScale}>
              <GlassCard className="h-full">
                <span className="mb-5 inline-flex font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                  {solution.highlight}
                </span>
                <h3 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {solution.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {solution.description}
                </p>
                <div
                  aria-hidden
                  className="mt-6 h-px w-12 bg-gradient-to-r from-accent to-transparent transition-all duration-500 group-hover:w-20"
                />
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
