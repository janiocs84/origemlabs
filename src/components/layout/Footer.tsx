"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { FOOTER_LINKS } from "@/data/site";
import { fadeIn } from "@/lib/motion";
import { PotionRunner } from "@/components/footer/PotionRunner";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="contato"
      className="relative z-10 border-t border-white/8 bg-background px-6 pt-16 pb-10 md:px-10 lg:px-16"
    >
      <motion.div
        variants={fadeIn}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        className="mx-auto max-w-6xl"
      >
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-8">
          <div>
            <a href="#topo" className="inline-flex items-center">
              <Image
                src="/img/labs_01.svg"
                alt="OrigemLabs"
                width={150}
                height={48}
                className="h-8 w-auto"
              />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Engenharia de sistemas e desenvolvimento web de alta performance.
              Transformamos complexidade em produtos digitais precisos.
            </p>
            <a
              href="mailto:contato@origemlabs.com"
              className="mt-6 inline-flex text-sm font-medium text-accent transition-opacity hover:opacity-80"
            >
              contato@origemlabs.com
            </a>
          </div>

          <FooterColumn title="Produto" links={FOOTER_LINKS.produto} />
          <FooterColumn title="Empresa" links={FOOTER_LINKS.empresa} />
          <FooterColumn title="Social" links={FOOTER_LINKS.social} external />
        </div>

        <div className="mt-12">
          <PotionRunner />
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-muted">
            © {year} OrigemLabs. Todos os direitos reservados.
          </p>
          <p className="text-xs text-muted/80">
            Código que impulsiona sistemas.
          </p>
        </div>
      </motion.div>
    </footer>
  );
}

type FooterColumnProps = {
  title: string;
  links: readonly { label: string; href: string }[];
  external?: boolean;
};

function FooterColumn({ title, links, external = false }: FooterColumnProps) {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
        {title}
      </p>
      <ul className="mt-4 flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="text-sm text-foreground/80 transition-colors hover:text-accent"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
