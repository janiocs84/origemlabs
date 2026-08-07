"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "framer-motion";
import { PROJECTS } from "@/data/projects";
import { ProjectCard } from "@/components/portfolio/ProjectCard";

/**
 * Progress starts as the title enters the viewport (not only when pinned),
 * so the first card arrives while the headline is still rising into place.
 */
export function Portfolio() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setTravel(Math.max(0, track.scrollWidth - window.innerWidth + 80));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    const id = requestAnimationFrame(measure);
    return () => {
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(id);
    };
  }, [measure]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    // Start tracking when portfolio is ~90% down the viewport (title visible)
    offset: ["start 0.92", "end end"],
  });

  const trackX = useTransform(scrollYProgress, (value) => {
    if (value <= 0.12) return 24;
    if (value >= 0.86) return -travel;
    const t = (value - 0.12) / (0.86 - 0.12);
    return 24 + t * (-travel - 24);
  });

  const titleOpacity = useTransform(
    scrollYProgress,
    [0, 0.6, 0.78],
    [1, 1, 0.4],
  );

  const progress = useTransform(scrollYProgress, [0, 0.86, 1], [0, 100, 100]);
  const progressWidth = useMotionTemplate`${progress}%`;

  return (
    <section
      id="portfolio"
      ref={sectionRef}
      className="relative z-10 h-[360vh] bg-background md:h-[400vh] isolate"
    >
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-16 md:pt-[4.5rem]">
        <motion.header
          style={{ opacity: titleOpacity }}
          className="relative z-30 shrink-0 bg-gradient-to-b from-background via-background to-background/0 px-6 pt-2 pb-3 md:px-10 md:pb-4 lg:px-16"
        >
          <div className="mx-auto max-w-6xl">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
              Portfólio
            </span>
            <h2 className="font-display mt-3 max-w-lg text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-[2.6rem] md:leading-[1.15]">
              Projetos que saíram do código para o mundo real
            </h2>
          </div>
        </motion.header>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background to-transparent md:w-16" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent md:w-24" />

          <motion.div
            ref={trackRef}
            style={{ x: trackX }}
            className="flex h-full items-center gap-5 will-change-transform px-[8vw] py-8 pr-[25vw] sm:gap-6 md:gap-8 md:py-10"
          >
            {PROJECTS.map((project, index) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={index}
                progress={scrollYProgress}
              />
            ))}
          </motion.div>
        </div>

        <div className="relative z-20 shrink-0 px-6 pt-2 pb-7 md:px-10 lg:px-16">
          <div className="mx-auto flex max-w-6xl items-center gap-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Scroll
            </span>
            <div className="h-px flex-1 overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-accent"
                style={{ width: progressWidth }}
              />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Explorar
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
