"use client";

import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";

/**
 * Fullscreen CTA that covers the end of Portfolio, then evaporates
 * into a solid background before Solutions begins in normal document flow.
 * No negative-margin overlap with the next section (avoids stacking bugs).
 */
export function Impact() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const layerOpacity = useTransform(
    scrollYProgress,
    [0, 0.1, 0.45, 0.72, 0.92],
    [0.5, 1, 1, 0.25, 0],
  );

  const contentOpacity = useTransform(
    scrollYProgress,
    [0.05, 0.16, 0.48, 0.7],
    [0, 1, 1, 0],
  );

  const contentY = useTransform(
    scrollYProgress,
    [0.05, 0.18, 0.5, 0.75],
    [32, 0, 0, -24],
  );

  const blurValue = useTransform(scrollYProgress, [0.5, 0.88], [0, 20]);
  const filter = useMotionTemplate`blur(${blurValue}px)`;
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.08]);
  const layerScale = useTransform(scrollYProgress, [0.5, 0.92], [1, 1.04]);

  const pointerEvents = useTransform(scrollYProgress, (value) =>
    value > 0.72 ? "none" : "auto",
  );

  return (
    <section
      id="impacto"
      ref={sectionRef}
      className="relative z-20 -mt-[70svh] h-[180vh] md:h-[200vh]"
    >
      {/* Solid stage — never transparent to particles during dissolve; clears under sticky header */}
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-background pt-16 md:pt-[4.5rem]">
        <motion.div
          style={{
            opacity: layerOpacity,
            filter,
            scale: layerScale,
            pointerEvents,
          }}
          className="absolute inset-0 origin-center will-change-[opacity,filter,transform]"
        >
          <motion.div style={{ scale: bgScale }} className="absolute inset-0">
            <Image
              src="/projects/impact-bg.svg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              data-image-placeholder="true"
              data-section="impact"
            />
            <div className="absolute inset-0 bg-[#121316]/65" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/55 to-[#121316]/30" />
          </motion.div>

          <motion.div
            style={{ y: contentY, opacity: contentOpacity }}
            className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
          >
            <p className="font-mono mb-6 text-xs uppercase tracking-[0.24em] text-accent">
              Próximo nível
            </p>
            <h2 className="font-display max-w-3xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-[3.25rem] lg:leading-[1.15]">
              Pronto para construir o próximo nível do seu ecossistema digital?
            </h2>
            <a
              href="#contato"
              className="mt-10 inline-flex min-w-[200px] items-center justify-center bg-accent px-8 py-4 text-sm font-semibold tracking-wide text-background transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
            >
              Iniciar Projeto
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
