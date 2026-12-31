import { clamp, lerp } from "./math";

/**
 * Fio verde que sai do frasco, desce pela margem e atravessa a página nas faixas
 * marcadas com data-cross, até o frasco final.
 */
export function createLine(svg: SVGSVGElement) {
  const paths = [...svg.querySelectorAll("path")];
  const tip = svg.querySelector("circle");
  let samples: { length: number; y: number }[] = [];
  let total = 0;
  let head = 0;

  function layout() {
    const start = document.querySelector("[data-line-start]");
    const end = document.querySelector("[data-line-end]");
    if (!start || !end) return;
    const page = document.documentElement;
    const width = page.clientWidth;
    const box = (el: Element) => {
      const rect = el.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + window.scrollY, h: rect.height };
    };
    const gutter = width < 700 ? 12 : Math.max(26, (width - 1320) / 2);
    const first = box(start);
    const last = box(end);
    const points: [number, number][] = [
      [first.x, first.y + first.h * 0.93],
      [first.x, first.y + first.h + 14],
      [gutter, first.y + first.h + 14],
    ];
    let side = 0;
    document.querySelectorAll("[data-cross]").forEach((band) => {
      const { y, h } = box(band);
      points.push([side ? width - gutter : gutter, y + h / 2]);
      side = 1 - side;
      points.push([side ? width - gutter : gutter, y + h / 2]);
    });
    const endY = last.y + last.h + 16;
    points.push([side ? width - gutter : gutter, endY], [last.x, endY], [last.x, last.y + last.h * 0.97]);

    let d = `M${points[0]}`;
    for (let i = 1; i < points.length - 1; i++) {
      const [px, py] = points[i - 1];
      const [x, y] = points[i];
      const [nx, ny] = points[i + 1];
      const before = Math.hypot(x - px, y - py);
      const after = Math.hypot(nx - x, ny - y);
      const r = Math.min(width < 700 ? 24 : 54, before / 2, after / 2);
      if (!before || !after) continue;
      d += `L${x - ((x - px) / before) * r} ${y - ((y - py) / before) * r}`;
      d += `Q${x} ${y} ${x + ((nx - x) / after) * r} ${y + ((ny - y) / after) * r}`;
    }
    d += `L${points[points.length - 1]}`;

    svg.setAttribute("height", "0");
    const height = page.scrollHeight;
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    paths.forEach((path) => path.setAttribute("d", d));
    total = paths[0].getTotalLength();
    samples = Array.from({ length: 241 }, (_, i) => {
      const length = (total * i) / 240;
      return { length, y: paths[0].getPointAtLength(length).y };
    });
    paths.slice(1).forEach((path) => path.setAttribute("stroke-dasharray", `${total}`));
  }

  function update(instant: boolean) {
    if (!samples.length) return;
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80;
    const target = window.scrollY + window.innerHeight * 0.66;
    let reach = 0;
    for (const sample of samples) if (sample.y <= target) reach = sample.length;
    if (bottom) reach = total;
    head = instant ? reach : lerp(head, reach, 0.09);
    const drawn = clamp(head, 0, total);
    paths.slice(1).forEach((path) => path.setAttribute("stroke-dashoffset", `${total - drawn}`));
    const point = paths[0].getPointAtLength(drawn);
    tip?.setAttribute("cx", `${point.x}`);
    tip?.setAttribute("cy", `${point.y}`);
  }

  layout();
  return { layout, update };
}
