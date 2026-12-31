import { createLine } from "./line";
import { clamp } from "./math";
import { createScene } from "./scene";

/** Liga a cena 3D, o fio e os efeitos de rolagem. Sem JavaScript ou WebGL, a página continua completa. */
export function startExperience(canvas: HTMLCanvasElement) {
  const root = document.documentElement;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stages = [...document.querySelectorAll<HTMLElement>("[data-shape]")];
  const fills = [...document.querySelectorAll<HTMLElement>("[data-fill]")];
  const tilts = [...document.querySelectorAll<HTMLElement>("[data-tilt]")];
  const night = document.querySelector<HTMLElement>("[data-night]");
  const toggle = document.querySelector<HTMLButtonElement>("[data-motion]");
  const svg = document.querySelector<SVGSVGElement>("[data-line]");
  const line = svg ? createLine(svg) : null;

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
    for (const el of fills) {
      const rect = el.getBoundingClientRect();
      const progress = calm ? 1 : clamp((height * 0.86 - rect.top) / (height * 0.42 + rect.height * 0.5), 0, 1);
      el.style.setProperty("--fill", `${progress * 100}%`);
    }
    for (const el of tilts) {
      const rect = el.getBoundingClientRect();
      const progress = calm ? 1 : clamp((height - rect.top) / (height * 0.62), 0, 1);
      el.style.setProperty("--tilt", `${(1 - progress) * 24}deg`);
      el.style.setProperty("--zoom", `${0.9 + progress * 0.1}`);
    }
    if (night) root.toggleAttribute("data-dark", night.getBoundingClientRect().top < 44);
  }

  function tick(now: number) {
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!paused) clock += delta;
    intro = Math.min(1, intro + delta / 1.9);
    effects();
    line?.update(calm);
    scene?.render(clock, intro, paused);
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    scene?.resize();
    line?.layout();
  }

  function onPointer(event: PointerEvent) {
    if (!paused) scene?.movePointer(event.clientX, event.clientY);
  }

  function onToggle() {
    paused = !paused;
    toggle?.setAttribute("aria-pressed", String(paused));
  }

  toggle?.setAttribute("aria-pressed", String(paused));
  toggle?.addEventListener("click", onToggle);
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  // Fontes e imagens mudam a altura da página depois do primeiro desenho.
  const observer = new ResizeObserver(() => line?.layout());
  observer.observe(document.body);
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    toggle?.removeEventListener("click", onToggle);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointer);
    scene?.dispose();
    delete root.dataset.scene;
    root.removeAttribute("data-dark");
  };
}
