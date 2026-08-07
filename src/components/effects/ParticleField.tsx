"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  CanvasTexture,
  Points,
  Vector3,
} from "three";

const PARTICLE_COUNT = 2400;
const ACCENT = "#76B900";
const REPULSION_RADIUS = 1.45;
const REPULSION_STRENGTH = 0.85;
const RETURN_STRENGTH = 0.28;
const DAMPING = 0.975;
const DRIFT_STRENGTH = 0.055;
const MOUSE_LERP = 0.045;
const MAX_SPEED = 0.035;

function createSoftCircleTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.45)");
  gradient.addColorStop(0.7, "rgba(255,255,255,0.08)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function ForceParticles({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<Points>(null);
  const targetMouse = useRef(new Vector3(9999, 9999, 0));
  const smoothMouse = useRef(new Vector3(9999, 9999, 0));
  const { viewport } = useThree();

  const texture = useMemo(() => createSoftCircleTexture(), []);

  const { positions, basePositions, velocities, phases } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const basePositions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const phases = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      // Soft cloud distribution — denser near center, sparse at edges
      const radius = Math.pow(Math.random(), 0.65) * 7.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta) * 1.35;
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.85;
      const z = radius * Math.cos(phi) * 0.7;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      basePositions[i3] = x;
      basePositions[i3 + 1] = y;
      basePositions[i3 + 2] = z;
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { positions, basePositions, velocities, phases };
  }, []);

  useEffect(() => {
    const updateMouse = (clientX: number, clientY: number) => {
      const x = (clientX / window.innerWidth) * 2 - 1;
      const y = -(clientY / window.innerHeight) * 2 + 1;
      targetMouse.current.set(
        (x * viewport.width) / 2,
        (y * viewport.height) / 2,
        0,
      );
    };

    const onMove = (event: MouseEvent) => {
      updateMouse(event.clientX, event.clientY);
    };

    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) updateMouse(touch.clientX, touch.clientY);
    };

    const onLeave = () => {
      targetMouse.current.set(9999, 9999, 0);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onTouch);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [viewport.height, viewport.width]);

  useFrame((state, delta) => {
    const points = pointsRef.current;
    if (!points) return;

    const posAttr = points.geometry.attributes.position as BufferAttribute;
    const pos = posAttr.array as Float32Array;
    const dt = Math.min(delta, 0.033);
    const time = state.clock.elapsedTime;

    if (reducedMotion) {
      points.rotation.y += dt * 0.004;
      return;
    }

    // Soft mouse tracking — avoids abrupt jumps
    smoothMouse.current.lerp(targetMouse.current, MOUSE_LERP);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const px = pos[i3];
      const py = pos[i3 + 1];
      const pz = pos[i3 + 2];
      const phase = phases[i];

      // Gentle organic drift
      velocities[i3] +=
        Math.sin(time * 0.28 + phase + basePositions[i3] * 0.4) *
        DRIFT_STRENGTH *
        dt;
      velocities[i3 + 1] +=
        Math.cos(time * 0.22 + phase * 1.3 + basePositions[i3 + 1] * 0.35) *
        DRIFT_STRENGTH *
        dt;
      velocities[i3 + 2] +=
        Math.sin(time * 0.18 + phase * 0.7) * DRIFT_STRENGTH * 0.45 * dt;

      // Soft force-field repulsion
      const dx = px - smoothMouse.current.x;
      const dy = py - smoothMouse.current.y;
      const dist = Math.hypot(dx, dy) + 0.0001;

      if (dist < REPULSION_RADIUS) {
        const falloff = 1 - dist / REPULSION_RADIUS;
        // Ease-out curve for organic push
        const force = falloff * falloff * REPULSION_STRENGTH;
        velocities[i3] += (dx / dist) * force * dt;
        velocities[i3 + 1] += (dy / dist) * force * dt;
      }

      // Slow spring back to rest
      velocities[i3] += (basePositions[i3] - px) * RETURN_STRENGTH * dt;
      velocities[i3 + 1] += (basePositions[i3 + 1] - py) * RETURN_STRENGTH * dt;
      velocities[i3 + 2] += (basePositions[i3 + 2] - pz) * RETURN_STRENGTH * dt;

      velocities[i3] *= DAMPING;
      velocities[i3 + 1] *= DAMPING;
      velocities[i3 + 2] *= DAMPING;

      // Cap speed so nothing snaps away
      const speed = Math.hypot(velocities[i3], velocities[i3 + 1], velocities[i3 + 2]);
      if (speed > MAX_SPEED) {
        const scale = MAX_SPEED / speed;
        velocities[i3] *= scale;
        velocities[i3 + 1] *= scale;
        velocities[i3 + 2] *= scale;
      }

      pos[i3] += velocities[i3];
      pos[i3 + 1] += velocities[i3 + 1];
      pos[i3 + 2] += velocities[i3 + 2];
    }

    posAttr.needsUpdate = true;
    points.rotation.y += dt * 0.008;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture ?? undefined}
        size={0.045}
        color={ACCENT}
        transparent
        opacity={0.42}
        sizeAttenuation
        depthWrite={false}
        blending={AdditiveBlending}
        alphaMap={texture ?? undefined}
      />
    </points>
  );
}

function Scene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <color attach="background" args={["#121316"]} />
      <ForceParticles reducedMotion={reducedMotion} />
    </>
  );
}

export function ParticleField() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#121316_82%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_-8%,rgba(118,185,0,0.04),transparent_55%)]" />
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 8], fov: 55, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        style={{ position: "absolute", inset: 0 }}
      >
        <Scene reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
