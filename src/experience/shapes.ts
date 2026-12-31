/** Formas em cubos. Cada célula é [x, y, z, cor, tipo]; y cresce para cima. */
export type Kind = "solid" | "liquid" | "bubble";
export type Cell = { x: number; y: number; z: number; color: string; kind: Kind };
export type Shape = {
  cells: Cell[];
  width: number;
  height: number;
  /** Inclinação de descanso, em radianos */
  pitch: number;
  yaw: number;
  roll: number;
};
export type ShapeName = "monster" | "karate" | "map" | "car" | "tv" | "tow" | "slime" | "rocket";

const PAPER = "#f7f4ec";
const INK = "#1b1d22";
const GREEN = "#86cf0c";
const LIME = "#c6f25a";
const ORANGE = "#ff5a2a";
const YELLOW = "#ffc21a";

const FLASK = `
.....###########.....
.....###########.....
.....###########.....
.......##...##.......
.......##...##.......
.......##...##.......
.......##...##.......
.......##...##.......
......##.....##......
.....##.......##.....
.....##.......##.....
....##.........##....
...##...........##...
...##...........##...
..##..lllllllll..##..
..##.lllllllllll.##..
.##..lllllllllll..##.
.##.lllllllllllll.##.
##..lllllllllllll..##
##.lllllllllllllll.##
##.lllllllllllllll.##
##.................##
.###################.
..#################..`;

function finish(cells: Cell[], pitch: number, yaw: number, roll = 0): Shape {
  const range = (key: "x" | "y" | "z") => {
    const values = cells.map((cell) => cell[key]);
    return [Math.min(...values), Math.max(...values)] as const;
  };
  const [x0, x1] = range("x");
  const [y0, y1] = range("y");
  const [z0, z1] = range("z");
  for (const cell of cells) {
    cell.x -= (x0 + x1) / 2;
    cell.y -= (y0 + y1) / 2;
    cell.z -= (z0 + z1) / 2;
  }
  const spanX = x1 - x0 + 1;
  const spanY = y1 - y0 + 1;
  const spanZ = z1 - z0 + 1;
  return {
    cells,
    width: spanX * Math.cos(yaw) + spanZ * Math.abs(Math.sin(yaw)),
    height: spanY * Math.cos(pitch) + spanZ * Math.sin(pitch),
    pitch,
    yaw,
    roll,
  };
}

function extrude(art: string, depths: Record<string, { depth: number; color: string; kind?: Kind }>) {
  const cells: Cell[] = [];
  const rows = art.trim().split("\n");
  rows.forEach((row, r) => {
    [...row].forEach((char, x) => {
      const spec = depths[char];
      if (!spec) return;
      for (let d = 0; d < spec.depth; d++) {
        cells.push({
          x,
          y: rows.length - r,
          z: d - (spec.depth - 1) / 2,
          color: spec.color,
          kind: spec.kind ?? "solid",
        });
      }
    });
  });
  return cells;
}

type Voxel = { color: string; kind: Kind };

/** Grade ocupada: guarda um cubo por posição e devolve só os visíveis. */
class Grid {
  private map = new Map<string, Voxel>();

  set(x: number, y: number, z: number, color: string, kind: Kind = "solid") {
    this.map.set(`${x},${y},${z}`, { color, kind });
  }

  add(cells: Cell[], dx: number, dy: number, dz: number) {
    for (const cell of cells) this.set(cell.x + dx, cell.y + dy, cell.z + dz, cell.color, cell.kind);
  }

  /** Tubo arredondado entre dois pontos. Com pontos iguais, vira uma esfera. */
  capsule(a: number[], b: number[], radius: number, color: string, kind: Kind = "solid") {
    const lo = a.map((value, i) => Math.floor(Math.min(value, b[i]) - radius));
    const hi = a.map((value, i) => Math.ceil(Math.max(value, b[i]) + radius));
    const ab = b.map((value, i) => value - a[i]);
    const len2 = ab.reduce((sum, value) => sum + value * value, 0) || 1;
    for (let x = lo[0]; x <= hi[0]; x++)
      for (let y = lo[1]; y <= hi[1]; y++)
        for (let z = lo[2]; z <= hi[2]; z++) {
          const p = [x, y, z];
          const t = Math.min(1, Math.max(0, p.reduce((sum, v, i) => sum + (v - a[i]) * ab[i], 0) / len2));
          const d2 = p.reduce((sum, v, i) => sum + (v - a[i] - ab[i] * t) ** 2, 0);
          if (d2 <= radius * radius) this.set(x, y, z, color, kind);
        }
  }

  /** Vários tubos em sequência, afinando até a ponta. */
  limb(points: number[][], from: number, to: number, color: string) {
    for (let i = 0; i < points.length - 1; i++) {
      const t = i / Math.max(1, points.length - 2);
      this.capsule(points[i], points[i + 1], from + (to - from) * t, color);
    }
  }

  /** Pinta o cubo da frente (maior z) em cada coluna que passa no teste. */
  paint(x0: number, x1: number, y0: number, y1: number, color: (x: number, y: number) => string | null) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++) {
        const tone = color(x, y);
        if (!tone) continue;
        for (let z = 40; z > -40; z--)
          if (this.map.has(`${x},${y},${z}`)) {
            this.set(x, y, z, tone);
            break;
          }
      }
  }

  surface(): Cell[] {
    const cells: Cell[] = [];
    for (const [key, voxel] of this.map) {
      const [x, y, z] = key.split(",").map(Number);
      const hidden =
        this.map.has(`${x + 1},${y},${z}`) &&
        this.map.has(`${x - 1},${y},${z}`) &&
        this.map.has(`${x},${y + 1},${z}`) &&
        this.map.has(`${x},${y - 1},${z}`) &&
        this.map.has(`${x},${y},${z + 1}`) &&
        this.map.has(`${x},${y},${z - 1}`);
      if (!hidden) cells.push({ x, y, z, color: voxel.color, kind: voxel.kind });
    }
    return cells;
  }
}

/** Rosto do monstrinho: um olho grande, um pequeno, boca torta e as bolhas do logo sobre a cabeça. */
function head(grid: Grid, cx: number, cy: number, cz: number, r: number) {
  grid.capsule([cx, cy, cz], [cx, cy, cz], r, GREEN);
  const eye = (ox: number, oy: number, size: number, look: number) => {
    const ex = cx + ox * r;
    const ey = cy + oy * r;
    const ez = cz + Math.sqrt(Math.max(0, 1 - ox * ox - oy * oy)) * r - size * 0.35;
    grid.capsule([ex, ey, ez], [ex, ey, ez], size, "#ffffff");
    const disc = (radius: number, color: string) =>
      grid.paint(Math.floor(ex - size), Math.ceil(ex + size), Math.floor(ey - size), Math.ceil(ey + size), (x, y) =>
        Math.hypot(x - ex - look, y - ey) <= radius ? color : null,
      );
    disc(size * 0.56, INK);
    if (size > 3) grid.paint(Math.round(ex - 1), Math.round(ex - 1), Math.round(ey + 1), Math.round(ey + 1), () => "#ffffff");
  };
  eye(-0.36, 0.28, r * 0.46, r * 0.06);
  eye(0.52, 0.42, r * 0.28, 0);
  const my = cy - r * 0.34;
  const half = r * 0.6;
  grid.paint(Math.floor(cx - half), Math.ceil(cx + half), Math.floor(my - r), Math.ceil(my + r * 0.3), (x, y) => {
    const dx = (x - cx) / half;
    if (Math.abs(dx) > 1) return null;
    const top = my + dx * r * 0.12;
    const bottom = top - (1 - dx * dx) * r * 0.42 - 0.6;
    if (y > top || y < bottom) return null;
    const tooth = r > 6 ? Math.abs(Math.round(x - cx) + 1) % 4 < 2 : Math.round(x - cx) === -1;
    return tooth && y > top - (r > 6 ? 2 : 1) ? "#ffffff" : "#4a0f2e";
  });
  const bubble = (ox: number, oy: number, size: number) => {
    const at = [Math.round(cx + ox * r), Math.round(cy + oy * r), cz];
    grid.capsule(at, at, size, LIME, "bubble");
  };
  bubble(-0.3, 1.42, Math.max(1, r * 0.24));
  bubble(0.36, 1.6, Math.max(1, r * 0.16));
  bubble(0, 2, Math.max(0.6, r * 0.11));
}

function monster() {
  const grid = new Grid();
  grid.add(
    extrude(FLASK, {
      "#": { depth: 7, color: PAPER },
      l: { depth: 5, color: GREEN, kind: "liquid" },
    }),
    0,
    0,
    0,
  );
  // O corpo sobe pelo gargalo e escorre pela borda.
  grid.capsule([10, 9, 0], [10, 25, 0], 2.4, GREEN);
  grid.capsule([10, 26, 0], [10, 29, 0], 6.2, GREEN);
  grid.capsule([4, 25, 2], [4, 19, 3], 1.4, GREEN);
  grid.capsule([8, 25, 4], [8, 21, 4], 1.3, GREEN);
  grid.capsule([16, 25, 2], [16, 16, 2], 1.5, GREEN);
  head(grid, 10, 35, 0, 9.4);
  grid.limb([[4, 28, 0], [-4, 27, 1], [-10, 31, 2], [-12, 38, 2], [-9, 42, 2]], 2.6, 1.4, GREEN);
  grid.limb([[16, 28, 0], [24, 26, 1], [30, 28, 2], [33, 34, 2], [31, 38, 2]], 2.6, 1.4, GREEN);
  for (const [x, y] of [[-4, 27], [-7, 29], [-10, 32], [-12, 36], [24, 26], [27, 27], [30, 29], [32, 33]])
    grid.paint(x, x + 1, y - 1, y, () => LIME);
  return finish(grid.surface(), 0.06, -0.24);
}

function slime() {
  const grid = new Grid();
  // Corpo em gota: largo embaixo, estreito em cima.
  grid.capsule([0, 7, 0], [0, 7, 0], 9.6, GREEN);
  grid.capsule([0, 11, 0], [0, 14, 0], 8, GREEN);
  head(grid, 0, 17, 0, 7.4);
  for (const side of [-1, 1]) {
    grid.limb([[side * 4, 0, 0], [side * 4.5, -4, 0]], 2.2, 2, GREEN);
    grid.capsule([side * 4.5, -6, 1], [side * 5, -6, 3], 2, ORANGE);
    grid.limb([[side * 8, 12, 0], [side * 14, 15, 1], [side * 16, 22, 1]], 2, 1.7, GREEN);
    grid.capsule([side * 16, 24, 1], [side * 16, 24, 1], 2.2, LIME);
  }
  return finish(grid.surface(), 0.08, 0.3);
}

function karate() {
  const grid = new Grid();
  const gi = "#fbfaf6";
  grid.capsule([1, 3, 0], [0, 13, 0], 2.3, gi);
  grid.capsule([1, 0, 0], [3, 0, 0], 1.7, GREEN);
  grid.capsule([1, 13, 0], [12, 20, 0], 2.3, gi);
  grid.capsule([14, 21, 0], [17, 24, 0], 2, ORANGE);
  grid.capsule([0, 14, 0], [-4, 21, 0], 3.4, gi);
  grid.capsule([-4, 20, 3], [2, 17, 5], 1.7, gi);
  grid.capsule([4, 19, 5], [4, 20, 5], 2, ORANGE);
  grid.capsule([-6, 20, -2], [-12, 16, -2], 1.7, gi);
  grid.capsule([-13, 18, -2], [-13, 19, -2], 2, ORANGE);
  head(grid, -7, 29, 0, 6.2);
  // Faixa preta: um anel na cintura e as duas pontas.
  for (let x = -5; x <= 4; x++)
    for (let z = -4; z <= 4; z++)
      for (let y = 14; y <= 15; y++) if ((x + 0.5) ** 2 + z ** 2 <= 17) grid.set(x, y, z, INK);
  for (let i = 0; i < 5; i++) {
    grid.set(-2 - i, 13 - i, 4, INK);
    grid.set(0, 13 - i, 4, INK);
  }
  return finish(grid.surface(), 0.06, -0.22);
}

function map() {
  const grid = new Grid();
  const cities = [
    { x: 9, z: 5, h: 13, r: 1.8 },
    { x: 3, z: 8, h: 9, r: 1.9 },
    { x: 7, z: 11, h: 7, r: 2.2 },
    { x: 13, z: 12, h: 5, r: 1.6 },
    { x: 1, z: 10, h: 4, r: 1.6 },
  ];
  const tones = ["#4a2a8c", "#6a3fc4", "#8b5cf0", "#b08cff", "#e0d0ff"];
  for (let x = 0; x < 16; x++)
    for (let z = 0; z < 16; z++) {
      const height = cities.reduce(
        (sum, city) => sum + city.h * Math.exp(-((x - city.x) ** 2 + (z - city.z) ** 2) / (city.r * city.r)),
        0,
      );
      const top = Math.round(height);
      for (let y = 0; y <= top; y++) grid.set(x, y, z, tones[Math.min(4, Math.floor(top / 2.4))]);
      // Parte de baixo irregular: uma ilha flutuando.
      const edge = Math.hypot(x - 7.5, z - 7.5);
      const deep = Math.round(Math.max(1, 8 - edge * 0.85 + ((Math.floor(x / 3) + Math.floor(z / 3) * 2) % 3)));
      for (let y = -1; y >= -deep; y--) grid.set(x, y, z, y < -4 ? "#241640" : "#38205f");
    }
  head(grid, 9, 18, 5, 5);
  return finish(grid.surface(), 0.34, -0.5);
}

function car() {
  const grid = new Grid();
  const body = "#1f49ff";
  const glass = "#bfe0ff";
  for (let x = 0; x < 26; x++)
    for (let z = 0; z < 12; z++) {
      for (let y = 2; y <= 6; y++) {
        const nose = (x === 0 || x === 25) && (y === 6 || z === 0 || z === 11);
        if (!nose) grid.set(x, y, z, y === 4 ? YELLOW : body);
      }
      for (let y = 7; y <= 11; y++) {
        const inset = Math.floor((y - 7) / 1.5);
        const from = 5 + inset;
        const to = 20 - inset * 2;
        if (x < from || x > to || z < 1 || z > 10) continue;
        const pillar = x === from + 7 || (y !== 11 && (z === 1 || z === 10) && (x === from || x === to));
        grid.set(x, y, z, y === 11 || pillar ? body : glass);
      }
    }
  for (const cx of [5.5, 19.5])
    for (let x = 0; x < 26; x++)
      for (let y = 0; y < 7; y++) {
        const d = Math.hypot(x - cx, y - 2.5);
        if (d > 3) continue;
        for (const z of [-1, 0, 1, 10, 11, 12]) grid.set(x, y, z, d < 1.4 ? "#d9dbe0" : "#2b2d36");
      }
  for (const z of [1, 2, 9, 10]) {
    grid.set(25, 5, z, "#fff6c9");
    grid.set(0, 5, z, ORANGE);
  }
  // O monstrinho sai pelo teto solar.
  grid.limb([[8, 13, 6], [4, 17, 6], [3, 21, 6]], 1.4, 1.2, GREEN);
  head(grid, 12, 17, 6, 5.6);
  return finish(grid.surface(), 0.2, -0.5);
}

function tv() {
  const grid = new Grid();
  const bars = ["#fff3c4", YELLOW, "#4cc3ff", "#8b5cf0", "#ff4f8b", "#1f49ff"];
  for (let x = 0; x < 34; x++)
    for (let y = 0; y < 22; y++) {
      const corner = (x === 0 || x === 33) && (y === 0 || y === 21);
      if (corner) continue;
      const frame = x < 2 || x > 31 || y < 2 || y > 19;
      for (let z = 0; z < 4; z++) grid.set(x, y, z, z < 2 ? "#2b2d36" : ORANGE);
      if (!frame) {
        // A tela fica um cubo para dentro da moldura.
        grid.set(x, y, 3, y < 5 ? INK : bars[Math.floor((x - 2) / 5)]);
      } else grid.set(x, y, 4, ORANGE);
    }
  // Letreiro no rodapé da tela.
  for (const x of [4, 5, 6, 8, 9, 11, 12, 13, 14, 24, 25, 27, 28, 29]) grid.set(x, 3, 3, LIME);
  grid.capsule([17, -3, 1], [17, 0, 1], 1.6, "#2b2d36");
  for (let x = 10; x <= 24; x++) for (let z = -2; z <= 5; z++) grid.set(x, -5, z, "#2b2d36");
  // O monstrinho atravessa a tela e segura a moldura.
  grid.capsule([17, 8, 3], [17, 10, 7], 5.4, GREEN);
  grid.limb([[13, 8, 7], [8, 5, 8], [6, 2, 6]], 1.9, 1.5, GREEN);
  grid.limb([[21, 9, 7], [29, 13, 9], [32, 20, 7]], 1.9, 1.5, GREEN);
  grid.capsule([6, 1, 6], [6, 1, 6], 2.1, LIME);
  grid.capsule([32, 22, 5], [32, 22, 5], 2.1, LIME);
  head(grid, 17, 15, 9, 7);
  return finish(grid.surface(), 0.1, -0.42);
}

function tow() {
  const grid = new Grid();
  const violet = "#6d3df5";
  const glass = "#bfe0ff";
  const dark = "#2b2d36";
  // Chassi e plataforma.
  for (let x = 0; x < 42; x++)
    for (let z = 0; z < 12; z++) {
      for (let y = 2; y <= 4; y++) grid.set(x, y, z, x === 41 ? PAPER : dark);
      if (x < 28) grid.set(x, 5, z, z === 0 || z === 11 ? (x % 4 < 2 ? YELLOW : INK) : "#b9bcc6");
    }
  // Cabine.
  for (let x = 29; x < 42; x++)
    for (let z = 0; z < 12; z++)
      for (let y = 5; y <= 16; y++) {
        if (x > 41 - Math.max(0, y - 11) * 0.8) continue;
        const side = (z === 0 || z === 11) && x > 31 && x < 38 && y > 10 && y < 15;
        const front = x > 36 && y > 10 && y < 16 && z > 0 && z < 11;
        grid.set(x, y, z, side || front ? glass : y === 8 ? YELLOW : violet);
      }
  for (const z of [1, 2, 9, 10]) grid.set(41, 6, z, "#fff6c9");
  const wheel = (cx: number, cy: number, radius: number, sides: number[]) => {
    for (let x = Math.floor(cx - radius); x <= cx + radius; x++)
      for (let y = Math.floor(cy - radius); y <= cy + radius; y++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= radius) for (const z of sides) grid.set(x, y, z, d < radius * 0.45 ? "#d9dbe0" : dark);
      }
  };
  for (const cx of [6.5, 14.5, 35.5]) wheel(cx, 2.5, 3.2, [-1, 0, 1, 10, 11, 12]);
  // Carro socorrido em cima da plataforma.
  for (let x = 2; x < 25; x++)
    for (let z = 2; z < 10; z++) {
      for (let y = 7; y <= 10; y++) grid.set(x, y, z, "#ff4f6b");
      for (let y = 11; y <= 14; y++) {
        const inset = y - 11;
        if (x < 7 + inset || x > 19 - inset * 1.5) continue;
        grid.set(x, y, z, y === 14 || x === 13 ? "#ff4f6b" : glass);
      }
    }
  for (const cx of [6.5, 19.5]) wheel(cx, 7.5, 2.1, [1, 2, 9, 10]);
  // O monstrinho sai do teto e ergue o giroflex.
  grid.limb([[31, 17, 6], [26, 20, 6], [25, 25, 6]], 1.5, 1.3, GREEN);
  grid.capsule([25, 28, 6], [25, 30, 6], 2, ORANGE);
  head(grid, 34, 22, 6, 5.8);
  return finish(grid.surface(), 0.2, -0.5);
}

function rocket() {
  const grid = new Grid();
  for (let y = 0; y <= 32; y++) {
    const radius = y < 4 ? 4.4 + y * 0.35 : y < 20 ? 6 : 6 * Math.sqrt(Math.max(0, 1 - ((y - 20) / 13) ** 2));
    for (let x = -7; x <= 7; x++)
      for (let z = -7; z <= 7; z++)
        if (Math.hypot(x, z) <= radius) grid.set(x, y, z, y > 24 || y === 4 || y === 5 ? ORANGE : PAPER);
  }
  for (let i = 0; i < 7; i++)
    for (let y = -4; y <= 8 - i; y++) {
      if (y < i - 4) continue;
      for (const w of [0, 1]) {
        grid.set(6 + i, y - i, w, ORANGE);
        grid.set(-6 - i, y - i, w, ORANGE);
      }
    }
  // Janela com o olho do monstrinho.
  const porthole = (radius: number, color: string) =>
    grid.paint(-6, 6, 9, 21, (x, y) => (Math.hypot(x, y - 15) <= radius ? color : null));
  porthole(4.6, INK);
  porthole(3.8, GREEN);
  const eye = (cx: number, radius: number, color: string) =>
    grid.paint(-6, 6, 9, 21, (x, y) => (Math.hypot(x - cx, y - 15.5) <= radius ? color : null));
  eye(-1.4, 2.1, "#ffffff");
  eye(-1.2, 1.1, INK);
  eye(2.4, 1.2, "#ffffff");
  eye(2.4, 0.5, INK);
  for (const [x, z, long] of [[0, 0, 11], [-2, 1, 8], [2, -1, 8], [0, 2, 7], [-1, -2, 6], [3, 1, 5], [-3, 0, 5]])
    for (let i = 1; i <= long; i++)
      for (const ox of [0, 1])
        for (const oz of [0, 1])
          grid.set(x + ox, -i, z + oz, i > long * 0.55 ? ORANGE : i > 2 ? YELLOW : "#fff3c4", "liquid");
  return finish(grid.surface(), 0.05, 0.35, -0.36);
}

export function buildShapes(): Record<ShapeName, Shape> {
  return { monster: monster(), karate: karate(), map: map(), car: car(), tv: tv(), tow: tow(), slime: slime(), rocket: rocket() };
}
