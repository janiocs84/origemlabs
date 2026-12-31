"use client";

import { useEffect, useRef } from "react";

/** Tela fixa onde a cena 3D é desenhada, atrás dos textos. */
export function Experience() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void import("@/experience").then(({ startExperience }) => {
      if (!cancelled) stop = startExperience(canvas);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
