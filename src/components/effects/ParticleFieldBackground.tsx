"use client";

import dynamic from "next/dynamic";

const ParticleFieldCanvas = dynamic(
  () =>
    import("@/components/effects/ParticleField").then(
      (mod) => mod.ParticleField,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-background"
      />
    ),
  },
);

export function ParticleFieldBackground() {
  return <ParticleFieldCanvas />;
}
