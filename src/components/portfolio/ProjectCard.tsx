"use client";

import Link from "next/link";
import {
  motion,
  type MotionValue,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import type { Project } from "@/data/projects";

const SIZE_CLASSES: Record<Project["size"], string> = {
  sm: "w-[190px] sm:w-[210px] h-[240px] sm:h-[260px]",
  md: "w-[230px] sm:w-[260px] h-[280px] sm:h-[310px]",
  lg: "w-[250px] sm:w-[290px] h-[310px] sm:h-[340px]",
  wide: "w-[280px] sm:w-[350px] h-[240px] sm:h-[280px]",
};

const LANE_CLASSES: Record<Project["lane"], string> = {
  high: "self-start",
  mid: "self-center",
  low: "self-end",
};

type ProjectCardProps = {
  project: Project;
  index: number;
  progress: MotionValue<number>;
};

export function ProjectCard({ project, index, progress }: ProjectCardProps) {
  // First card starts as soon as the title enters view (progress ~0)
  const enterStart = index * 0.028;
  const enterEnd = enterStart + 0.07;

  const fromX = 120 + index * 36;
  const fromY = 160 + (index % 3) * 28;
  const fromRotate = 7 + (index % 3) * 2.5;

  const rawX = useTransform(progress, [enterStart, enterEnd], [fromX, 0]);
  const rawY = useTransform(progress, [enterStart, enterEnd], [fromY, 0]);
  const rawRotate = useTransform(
    progress,
    [enterStart, enterEnd],
    [fromRotate, index % 2 === 0 ? -1.2 : 1.5],
  );
  const rawOpacity = useTransform(
    progress,
    [enterStart, enterStart + 0.025, enterEnd],
    [0, 1, 1],
  );
  const rawScale = useTransform(progress, [enterStart, enterEnd], [0.86, 1]);

  const spring = {
    stiffness: 210 + index * 8,
    damping: 16 + (index % 3),
    mass: 0.42 + index * 0.03,
  };

  const enterX = useSpring(rawX, spring);
  const enterY = useSpring(rawY, spring);
  const rotate = useSpring(rawRotate, {
    stiffness: 140,
    damping: 14,
    mass: 0.45,
  });
  const opacity = useSpring(rawOpacity, { stiffness: 260, damping: 28 });
  const scale = useSpring(rawScale, spring);

  // Continuous organic drift after arrival
  const driftX = useMotionValue(0);
  const driftY = useMotionValue(0);
  const driftRotate = useMotionValue(0);

  useAnimationFrame((time) => {
    const t = time / 1000;
    const phase = index * 1.37;
    // Keep drift gentle and mostly horizontal so cards aren't clipped by overflow
    driftX.set(Math.sin(t * 0.55 + phase) * (4 + index * 0.4));
    driftY.set(Math.sin(t * 0.38 + phase * 1.1) * 3);
    driftRotate.set(Math.sin(t * 0.32 + phase) * 0.9);
  });

  const x = useTransform([enterX, driftX], ([base, drift]) => Number(base) + Number(drift));
  const y = useTransform([enterY, driftY], ([base, drift]) => Number(base) + Number(drift));
  const combinedRotate = useTransform(
    [rotate, driftRotate],
    ([base, drift]) => Number(base) + Number(drift),
  );

  return (
    <motion.div
      style={{ x, y, rotate: combinedRotate, opacity, scale }}
      className={`shrink-0 will-change-transform ${LANE_CLASSES[project.lane]}`}
    >
      <Link
        href={`/projetos/${project.slug}`}
        className={`group relative block overflow-hidden rounded-2xl border border-white/10 bg-[#17191d] ${SIZE_CLASSES[project.size]} transition-[border-color,box-shadow] duration-500 hover:border-accent/50 hover:shadow-[0_0_48px_-14px_rgba(118,185,0,0.4)]`}
        aria-label={`Ver projeto ${project.title}`}
      >
        <div
          className="absolute inset-0"
          data-image-placeholder="true"
          data-project-slug={project.slug}
          data-replace-src={project.image}
          aria-hidden
        >
          <div
            className="absolute inset-0 opacity-90 transition-transform duration-700 group-hover:scale-105"
            style={{
              background: `
                radial-gradient(ellipse 80% 60% at 80% 10%, ${project.accent}33, transparent 55%),
                radial-gradient(ellipse 70% 50% at 10% 90%, ${project.accent}22, transparent 50%),
                linear-gradient(160deg, #1a1c20 0%, #121316 55%, #161a12 100%)
              `,
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage: `
                linear-gradient(${project.accent}40 1px, transparent 1px),
                linear-gradient(90deg, ${project.accent}40 1px, transparent 1px)
              `,
              backgroundSize: "28px 28px",
              maskImage:
                "radial-gradient(ellipse at center, black 20%, transparent 75%)",
            }}
          />
          <div
            className="absolute top-6 right-6 h-16 w-16 rounded-full blur-2xl"
            style={{ background: project.accent, opacity: 0.35 }}
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/50 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
            {project.category}
          </span>
          <h3 className="font-display mt-2 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">
            {project.summary}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
