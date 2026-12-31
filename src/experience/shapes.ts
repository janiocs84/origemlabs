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
};
export type ShapeName = "flask" | "karate" | "map" | "car" | "cursor";

const PAPER = "#f7f4ec";
const INK = "#1b1d22";
const GREEN = "#76b900";

const FLASK = `
.........gg..........
.........gg..........
.....................
......ggg...g........
.....ggggg.ggg.......
.....ggggg..g........
.....ggggg...........
......ggg............
.....................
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

const CURSOR = `
##..........
#o#.........
#oo#........
#ooo#.......
#oooo#......
#ooooo#.....
#oooooo#....
#ooooooo#...
#oooooooo#..
#ooooooooo#.
#oooooo#####
#ooo#oo#....
#oo##oo#....
#o#..#oo#...
##...#oo#...
#.....#oo#..
......#oo#..
.......##...`;

function finish(cells: Cell[], pitch: number, yaw: number): Shape {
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

/** Grade ocupada: guarda uma cor por posição e devolve só os cubos visíveis. */
class Grid {
  private map = new Map<string, string>();

  set(x: number, y: number, z: number, color: string) {
    this.map.set(`${x},${y},${z}`, color);
  }

  capsule(a: number[], b: number[], radius: number, color: string) {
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
          if (d2 <= radius * radius) this.set(x, y, z, color);
        }
  }

  surface(): Cell[] {
    const cells: Cell[] = [];
    for (const [key, color] of this.map) {
      const [x, y, z] = key.split(",").map(Number);
      const hidden =
        this.map.has(`${x + 1},${y},${z}`) &&
        this.map.has(`${x - 1},${y},${z}`) &&
        this.map.has(`${x},${y + 1},${z}`) &&
        this.map.has(`${x},${y - 1},${z}`) &&
        this.map.has(`${x},${y},${z + 1}`) &&
        this.map.has(`${x},${y},${z - 1}`);
      if (!hidden) cells.push({ x, y, z, color, kind: "solid" });
    }
    return cells;
  }
}

function flask() {
  return finish(
    extrude(FLASK, {
      "#": { depth: 5, color: PAPER },
      l: { depth: 3, color: GREEN, kind: "liquid" },
      g: { depth: 3, color: GREEN, kind: "bubble" },
    }),
    0.1,
    -0.42,
  );
}

function cursor() {
  return finish(extrude(CURSOR, { "#": { depth: 4, color: INK }, o: { depth: 4, color: GREEN } }), 0.12, 0.45);
}

function karate() {
  const grid = new Grid();
  const gi = "#fbfaf6";
  const skin = "#c98d63";
  grid.capsule([1, 3, 0], [0, 13, 0], 2.1, gi);
  grid.capsule([1, 0, 0], [3, 0, 0], 1.5, skin);
  grid.capsule([1, 13, 0], [12, 20, 0], 2, gi);
  grid.capsule([14, 21, 0], [16, 23, 0], 1.6, "#e2231a");
  grid.capsule([0, 14, 0], [-5, 21, 0], 3, gi);
  grid.capsule([-5, 21, 3], [0, 20, 5], 1.6, gi);
  grid.capsule([1, 21, 5], [2, 24, 5], 1.6, "#e2231a");
  grid.capsule([-5, 21, -3], [-10, 17, -4], 1.6, gi);
  grid.capsule([-9, 15, -4], [-7, 15, -4], 1.6, "#e2231a");
  grid.capsule([-8, 27, 0], [-8, 27.5, 0], 2.9, skin);
  grid.capsule([-8.6, 29.4, 0], [-9.4, 28.4, 0], 2.3, INK);
  // Faixa preta: um anel na cintura e as duas pontas.
  for (let x = -4; x <= 4; x++)
    for (let z = -4; z <= 4; z++)
      for (let y = 14; y <= 15; y++) if ((x + 1) ** 2 + z ** 2 <= 12) grid.set(x, y, z, INK);
  for (let i = 0; i < 4; i++) {
    grid.set(-1 - i, 13 - i, 4, INK);
    grid.set(1, 13 - i, 4, INK);
  }
  return finish(grid.surface(), 0.08, -0.35);
}

function map() {
  const grid = new Grid();
  const cities = [
    { x: 4, z: 4, h: 13, r: 1.7 },
    { x: 11, z: 6, h: 9, r: 1.9 },
    { x: 7, z: 11, h: 7, r: 2.2 },
    { x: 13, z: 12, h: 5, r: 1.6 },
    { x: 1, z: 10, h: 4, r: 1.6 },
  ];
  const tones = ["#d9daf0", "#aeb1dd", "#8387c5", "#5054a1", "#3b3f86"];
  for (let x = 0; x < 16; x++)
    for (let z = 0; z < 16; z++) {
      const height = cities.reduce(
        (sum, city) => sum + city.h * Math.exp(-((x - city.x) ** 2 + (z - city.z) ** 2) / (city.r * city.r)),
        0,
      );
      const top = Math.round(height);
      for (let y = 0; y <= top; y++) grid.set(x, y, z, tones[Math.min(4, Math.floor(top / 2.4))]);
    }
  // Marcador sobre a cidade que mais vende.
  grid.capsule([4, 21, 4], [4, 21, 4], 2.6, GREEN);
  grid.capsule([4, 17, 4], [4, 19, 4], 1.1, GREEN);
  return finish(grid.surface(), 0.5, 0.72);
}

function car() {
  const grid = new Grid();
  const body = "#1733c9";
  const glass = "#cfe3f5";
  for (let x = 0; x < 26; x++)
    for (let z = 0; z < 12; z++) {
      for (let y = 2; y <= 6; y++) {
        const nose = (x === 0 || x === 25) && (y === 6 || z === 0 || z === 11);
        if (!nose) grid.set(x, y, z, y === 4 ? "#fbdf4b" : body);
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
        for (const z of [-1, 0, 1, 10, 11, 12]) grid.set(x, y, z, d < 1.4 ? "#d9dbe0" : INK);
      }
  for (const z of [1, 2, 9, 10]) {
    grid.set(25, 5, z, "#fff6c9");
    grid.set(0, 5, z, "#e2231a");
  }
  return finish(grid.surface(), 0.26, -0.62);
}

export function buildShapes(): Record<ShapeName, Shape> {
  return { flask: flask(), karate: karate(), map: map(), car: car(), cursor: cursor() };
}
