import {
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
  Euler,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clamp, lerp, random, smoothstep } from "./math";
import { buildShapes, type Shape, type ShapeName } from "./shapes";

const CAMERA_DISTANCE = 1800;

type Slot = { x: number; y: number; z: number; size: number; color: Color; kind: number };

/** Distribui as células de cada forma pelos mesmos cubos, em ordem embaralhada e estável. */
function toSlots(shape: Shape, count: number, seed: number): Slot[] {
  const next = random(seed);
  const slots: Slot[] = shape.cells.map((cell) => ({
    x: cell.x,
    y: cell.y,
    z: cell.z,
    size: 1,
    color: new Color(cell.color),
    kind: cell.kind === "bubble" ? 2 : cell.kind === "liquid" ? 1 : 0,
  }));
  while (slots.length < count) {
    const twin = slots[Math.floor(next() * shape.cells.length)];
    slots.push({ ...twin, size: 0 });
  }
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return slots;
}

export function createScene(canvas: HTMLCanvasElement, stages: HTMLElement[]) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  const camera = new PerspectiveCamera(40, 1, 200, 5000);
  camera.position.z = CAMERA_DISTANCE;

  const sun = new DirectionalLight("#fff1dd", 2.9);
  sun.position.set(-520, 760, 900);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 1.5;
  scene.add(sun, sun.target);

  // Luzes coloridas de contorno: roxo de um lado, verde do outro.
  const violet = new DirectionalLight("#8a4dff", 3.4);
  violet.position.set(900, 200, -700);
  const lime = new DirectionalLight("#b6ff3a", 1.5);
  lime.position.set(-900, -500, -300);
  scene.add(violet, lime);

  const shapes = buildShapes();
  const names = Object.keys(shapes) as ShapeName[];
  const count = Math.max(...names.map((name) => shapes[name].cells.length));
  const slots = Object.fromEntries(names.map((name, i) => [name, toSlots(shapes[name], count, 11 + i)])) as Record<
    ShapeName,
    Slot[]
  >;

  const geometry = new RoundedBoxGeometry(0.97, 0.97, 0.97, 2, 0.13);
  const material = new MeshStandardMaterial({ roughness: 0.42, metalness: 0 });
  const cubes = new InstancedMesh(geometry, material, count);
  cubes.instanceMatrix.setUsage(DynamicDrawUsage);
  cubes.castShadow = true;
  cubes.receiveShadow = true;
  cubes.frustumCulled = false;
  const group = new Group();
  group.add(cubes);
  scene.add(group);

  const next = random(5);
  const drift = Array.from({ length: count }, () => {
    const direction = new Vector3(next() - 0.5, next() - 0.5, next() - 0.35).normalize();
    return { direction, delay: next(), phase: next() * Math.PI * 2, spin: (next() - 0.5) * 7 };
  });

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, power: 0 };
  const matrix = new Matrix4();
  const position = new Vector3();
  const scale = new Vector3();
  const quaternion = new Quaternion();
  const euler = new Euler();
  const color = new Color();
  const local = new Vector3();
  let width = 0;
  let height = 0;
  let paintedKey = "";

  function resize() {
    width = window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = (2 * Math.atan(height / 2 / CAMERA_DISTANCE) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    const shadow = sun.shadow.camera;
    const reach = Math.max(width, height) * 0.62;
    shadow.left = shadow.bottom = -reach;
    shadow.right = shadow.top = reach;
    shadow.near = 100;
    shadow.far = 3000;
    shadow.updateProjectionMatrix();
  }

  function movePointer(x: number, y: number) {
    pointer.tx = x - width / 2;
    pointer.ty = height / 2 - y;
    pointer.power = 1;
  }

  /** Lê onde cada palco está na tela e decide entre quais duas formas estamos. */
  function readStages() {
    const middle = height / 2;
    const boxes = stages.map((stage) => {
      const rect = stage.getBoundingClientRect();
      return {
        shape: stage.dataset.shape as ShapeName,
        x: rect.left + rect.width / 2 - width / 2,
        y: middle - (rect.top + rect.height / 2),
        width: rect.width,
        height: rect.height,
      };
    });
    let index = 0;
    while (index < boxes.length - 1 && boxes[index + 1].y >= 0) index++;
    const from = boxes[index];
    const to = boxes[Math.min(index + 1, boxes.length - 1)];
    const gap = from.y - to.y;
    const progress = gap > 1 ? smoothstep(0.3, 0.72, clamp(from.y / gap, 0, 1)) : 0;
    return { from, to, progress };
  }

  function render(time: number, intro: number, still: boolean) {
    const { from, to, progress } = readStages();
    const a = shapes[from.shape];
    const b = shapes[to.shape];
    const fit = (box: typeof from, shape: Shape) => Math.min(box.width / shape.width, box.height / shape.height);
    const size = lerp(fit(from, a), fit(to, b), progress);

    pointer.x = lerp(pointer.x, pointer.tx, 0.08);
    pointer.y = lerp(pointer.y, pointer.ty, 0.08);
    pointer.power *= 0.985;

    const float = still ? 0 : Math.sin(time * 0.9) * 7;
    group.position.set(lerp(from.x, to.x, progress), lerp(from.y, to.y, progress) + float, 0);
    const travel = Math.sin(progress * Math.PI);
    const sway = still ? 0 : Math.sin(time * 0.5) * 0.07;
    group.rotation.set(
      lerp(a.pitch, b.pitch, progress) - (pointer.y / Math.max(height, 1)) * 0.22,
      lerp(a.yaw, b.yaw, progress) + sway + (pointer.x / Math.max(width, 1)) * 0.4 + travel * 1.1,
      lerp(a.roll, b.roll, progress),
    );
    group.scale.setScalar(size);
    group.updateMatrixWorld();
    // Fora da tela não há o que desenhar.
    group.visible = Math.abs(group.position.y) < height;

    local.set(pointer.x, pointer.y, 60);
    group.worldToLocal(local);

    const slotsA = slots[from.shape];
    const slotsB = slots[to.shape];
    const key = `${from.shape}${to.shape}${progress.toFixed(3)}`;
    const repaint = key !== paintedKey;

    for (let i = 0; i < count; i++) {
      const p = slotsA[i];
      const q = slotsB[i];
      const d = drift[i];
      const t = smoothstep(0, 1, clamp(progress * 1.7 - d.delay * 0.7, 0, 1));
      const open = clamp(intro * 1.6 - d.delay * 0.6, 0, 1);
      const arrive = 1 - (1 - open) ** 3;
      const scatter = Math.sin(t * Math.PI) * 9 + (1 - arrive) * 46;
      position.set(
        lerp(p.x, q.x, t) + d.direction.x * scatter,
        lerp(p.y, q.y, t) + d.direction.y * scatter,
        lerp(p.z, q.z, t) + d.direction.z * scatter,
      );
      const kind = t < 0.5 ? p.kind : q.kind;
      let grow = lerp(p.size, q.size, t) * smoothstep(0, 0.35, open);
      if (!still && kind === 1) position.y += Math.sin(time * 2.1 + p.x * 0.55) * 0.34;
      if (!still && kind === 2) {
        position.y += (Math.sin(time * 1.3) + 1) * 0.7;
        position.x += Math.sin(time * 0.9) * 0.35;
      }
      // Os cubos abrem espaço para o ponteiro.
      const dx = position.x - local.x;
      const dy = position.y - local.y;
      const near = Math.hypot(dx, dy);
      if (pointer.power > 0.02 && near < 7) {
        const push = (1 - near / 7) ** 2 * 3.4 * pointer.power;
        position.x += (dx / (near + 0.01)) * push;
        position.y += (dy / (near + 0.01)) * push;
        position.z += push * 1.4;
      }
      const turn = d.spin * (Math.sin(t * Math.PI) + (1 - arrive));
      quaternion.setFromEuler(euler.set(turn, turn * 0.7, 0));
      grow = Math.max(grow, 0.0001);
      cubes.setMatrixAt(i, matrix.compose(position, quaternion, scale.setScalar(grow)));
      if (repaint) cubes.setColorAt(i, color.lerpColors(p.color, q.color, t));
    }
    cubes.instanceMatrix.needsUpdate = true;
    if (repaint && cubes.instanceColor) cubes.instanceColor.needsUpdate = true;
    paintedKey = key;
    renderer.render(scene, camera);
  }

  function dispose() {
    geometry.dispose();
    material.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  resize();
  return { render, resize, movePointer, dispose };
}
