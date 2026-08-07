"use client";

import { motion } from "framer-motion";
import { TECH_STACK } from "@/data/site";
import { fadeInScale, staggerContainer } from "@/lib/motion";
import { SectionHeading } from "@/components/ui/SectionPrimitives";

export function TechStack() {
  return (
    <section
      id="tech"
      className="relative z-10 overflow-hidden bg-background px-6 py-24 md:px-10 md:py-28 lg:px-16"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Tech Stack"
          title="Ferramentas de alta performance"
          description="Escolhemos tecnologias modernas, estáveis e prontas para produção — do frontend imersivo à infraestrutura em nuvem."
        />

        <motion.ul
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4"
        >
          {TECH_STACK.map((tech) => (
            <motion.li key={tech.name} variants={fadeInScale}>
              <div className="flex h-full flex-col items-start justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-4 py-5 transition-colors duration-300 hover:border-accent/35 hover:bg-accent/[0.06] sm:px-5">
                <span className="font-display text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  {tech.name}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  {tech.category}
                </span>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
