import { clamp } from "./math";
import { createScene } from "./scene";

/** Liga a cena 3D e os efeitos de rolagem. Sem JavaScript ou WebGL, a página continua completa. */
export function startExperience(canvas: HTMLCanvasElement) {
  const root = document.documentElement;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stages = [...document.querySelectorAll<HTMLElement>("[data-shape]")];
  const drifters = [...document.querySelectorAll<HTMLElement>("[data-depth]")];
  const rail = document.querySelector<HTMLElement>("[data-rail]");
  const tilts = [...document.querySelectorAll<HTMLElement>("[data-tilt]")];
  const toggle = document.querySelector<HTMLButtonElement>("[data-motion]");

  let scene: ReturnType<typeof createScene> | null = null;
  try {
    scene = createScene(canvas, stages);
    root.dataset.scene = "on";
  } catch {
    root.dataset.scene = "off";
  }

  let paused = calm;
  let clock = 0;
  let last = performance.now();
  let intro = calm ? 1 : 0;
  let frame = 0;

  function effects() {
    const height = window.innerHeight;
    for (const el of drifters) {
      const parent = el.parentElement;
      if (!parent || calm) continue;
      const rect = parent.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - height / 2) * Number(el.dataset.depth);
      el.style.setProperty("--drift", `${offset}px`);
    }
    if (rail) {
      const box = rail.getBoundingClientRect();
      const track = rail.querySelector<HTMLElement>("ul");
      const progress = clamp(-box.top / Math.max(1, box.height - height), 0, 1);
      const travel = track ? Math.max(0, track.scrollWidth - window.innerWidth) : 0;
      rail.style.setProperty("--rail", `${-progress * travel}px`);
    }
    for (const el of tilts) {
      const rect = el.getBoundingClientRect();
      const progress = calm ? 1 : clamp((height - rect.top) / (height * 0.62), 0, 1);
      el.style.setProperty("--tilt", `${(1 - progress) * 20}deg`);
      el.style.setProperty("--zoom", `${0.9 + progress * 0.1}`);
    }
  }

  function tick(now: number) {
    const elapsed = (now - last) / 1000;
    const delta = Math.min(elapsed, 0.05);
    last = now;
    if (!paused) clock += delta;
    intro = Math.min(1, intro + Math.min(elapsed, 0.25) / 1.9);
    effects();
    scene?.render(clock, intro, paused);
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    scene?.resize();
  }

  function onPointer(event: PointerEvent) {
    if (!paused) scene?.movePointer(event.clientX, event.clientY);
  }

  function onToggle() {
    paused = !paused;
    toggle?.setAttribute("aria-pressed", String(paused));
    root.toggleAttribute("data-paused", paused);
  }

  toggle?.setAttribute("aria-pressed", String(paused));
  toggle?.addEventListener("click", onToggle);
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    toggle?.removeEventListener("click", onToggle);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointer);
    scene?.dispose();
    delete root.dataset.scene;
  };
}
