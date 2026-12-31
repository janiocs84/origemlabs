"use client";

import NextImage from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  isGameAudioEnabled,
  loadGameAudioPreference,
  playSfx,
  setGameAudioEnabled,
  startMusic,
  stopMusic,
} from "@/lib/gameAudio";

type GamePhase = "idle" | "ready" | "playing" | "over";
type PickupKind =
  | "normal"
  | "toxic"
  | "heal"
  | "slow"
  | "laserCrystal"
  | "shieldCrystal"
  | "ammo"
  | "ammoPower";

type Pickup = {
  kind: PickupKind;
  x: number;
  y: number;
  w: number;
  h: number;
  bob: number;
  baseY: number;
  amp: number;
  freq: number;
};

type Bullet = {
  x: number;
  y: number;
  vx: number;
  w: number;
  h: number;
  powered?: boolean;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
};

const GRAVITY = 0.62;
const GRAVITY_HOLD = 0.28;
const GRAVITY_SLOW = 0.78;
const JUMP_CUT = 0.42;
const JUMP_VELOCITY = -9.4;
const JUMP_VELOCITY_SLOW = -6.4;
const GROUND_PAD = 18;
const PLAYER_W = 28;
const PLAYER_H = 36;
const PLAYER_DUCK_H = 20;
const MIN_SPAWN_GAP_X = 78;
const MIN_SPAWN_GAP_Y = 44;
const MAX_LIVES = 3;
const SLOW_DURATION_MS = 2000;
const INVULN_DURATION_MS = 4500;
const LASER_DURATION_MS = 280;
const LASER_UNLOCK_AT = 100;
const SHIELD_UNLOCK_AT = 130;
const GUN_UNLOCK_AT = 200;
const GUN_START_AMMO = 5;
const AMMO_CLIP_SIZE = 5;
const BULLET_SPEED = 9.5;
const RAPID_DURATION_MS = 10000;
const CHEAT_TAPS = 17;
const HAHA_DURATION_MS = 850;

const PICKUP_SRC: Record<PickupKind, string> = {
  normal: "/img/pocao.svg",
  toxic: "/img/pocao_01.svg",
  slow: "/img/pocao_02.svg",
  heal: "/img/pocao_03.svg",
  laserCrystal: "/img/cristal_01.svg",
  shieldCrystal: "/img/cristal_02.svg",
  ammo: "/img/bala_01.svg",
  ammoPower: "/img/bala_02.svg",
};

function pickPotionKind(unlocked: {
  gun: boolean;
  laser: boolean;
  shield: boolean;
}): PickupKind {
  const roll = Math.random();
  // Frequentes · amarela · raros no fim
  if (roll < 0.36) return "normal";
  if (roll < 0.72) return "toxic";
  if (roll < 0.9) return "slow";

  // Azul e pente ~2.5% · pente power bem mais raro (~0.8%) · cristais ~1%
  if (roll < 0.925) return "heal";
  let cursor = 0.925;
  if (unlocked.gun) {
    if (roll < cursor + 0.025) return "ammo";
    cursor += 0.025;
    if (roll < cursor + 0.008) return "ammoPower";
    cursor += 0.008;
  }
  if (unlocked.laser) {
    if (roll < cursor + 0.01) return "laserCrystal";
    cursor += 0.01;
  }
  if (unlocked.shield) {
    if (roll < cursor + 0.01) return "shieldCrystal";
  }
  return "slow";
}

export function PotionRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<Partial<Record<PickupKind, HTMLImageElement>>>({});
  const rafRef = useRef(0);
  const phaseRef = useRef<GamePhase>("idle");
  const scoreRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const bestRef = useRef(0);
  const speedRef = useRef(3.4);
  const spawnTimerRef = useRef(0);
  const slowUntilRef = useRef(0);
  const slowedRef = useRef(false);
  const playerRef = useRef({
    x: 48,
    y: 0,
    vy: 0,
    grounded: true,
    ducking: false,
  });
  const pickupsRef = useRef<Pickup[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const duckHeldRef = useRef(false);
  const jumpHeldRef = useRef(false);
  const hurtUntilRef = useRef(0);
  const shakeRef = useRef(0);

  const laserChargesRef = useRef(0);
  const shieldChargesRef = useRef(0);
  const bulletsCountRef = useRef(0);
  const gunUnlockedRef = useRef(false);
  const rapidUntilRef = useRef(0);
  const rapidActiveRef = useRef(false);
  const invulnUntilRef = useRef(0);
  const invulnActiveRef = useRef(false);
  const laserUntilRef = useRef(0);
  const laserUnlockedRef = useRef(false);
  const shieldUnlockedRef = useRef(false);
  const pausedRef = useRef(false);
  const pauseStartedAtRef = useRef(0);
  const cheatGunTapsRef = useRef(0);
  const cheatLaserTapsRef = useRef(0);
  const cheatShieldTapsRef = useRef(0);
  const hahaUntilRef = useRef(0);

  const [phase, setPhase] = useState<GamePhase>("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [slowed, setSlowed] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [laserCharges, setLaserCharges] = useState(0);
  const [shieldCharges, setShieldCharges] = useState(0);
  const [bulletsCount, setBulletsCount] = useState(0);
  const [rapidActive, setRapidActive] = useState(false);
  const [invulnActive, setInvulnActive] = useState(false);
  const [laserUnlocked, setLaserUnlocked] = useState(false);
  const [shieldUnlocked, setShieldUnlocked] = useState(false);
  const [gunUnlocked, setGunUnlocked] = useState(false);
  const [paused, setPaused] = useState(false);

  const syncPhase = useCallback((next: GamePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const endGame = useCallback(() => {
    const nextBest = Math.max(bestRef.current, scoreRef.current);
    bestRef.current = nextBest;
    setBest(nextBest);
    window.localStorage.setItem("origem-potion-best", String(nextBest));
    slowUntilRef.current = 0;
    slowedRef.current = false;
    setSlowed(false);
    invulnUntilRef.current = 0;
    invulnActiveRef.current = false;
    laserUntilRef.current = 0;
    rapidUntilRef.current = 0;
    rapidActiveRef.current = false;
    pausedRef.current = false;
    pauseStartedAtRef.current = 0;
    setInvulnActive(false);
    setRapidActive(false);
    setPaused(false);
    playSfx("over");
    syncPhase("over");
  }, [syncPhase]);

  const spawnHurtFx = useCallback((x: number, y: number) => {
    hurtUntilRef.current = performance.now() + 320;
    shakeRef.current = 7;
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
      const speed = 1.4 + Math.random() * 2.8;
      particlesRef.current.push({
        x: x + PLAYER_W / 2,
        y: y + PLAYER_H / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        life: 1,
        maxLife: 1,
        size: 1.5 + Math.random() * 2.5,
        color: Math.random() > 0.35 ? "#F24F26" : "#ff8a70",
      });
    }
  }, []);

  const resetRun = useCallback(() => {
    const canvas = canvasRef.current;
    const height = canvas?.clientHeight ?? 188;
    const groundY = height - GROUND_PAD - PLAYER_H;
    playerRef.current = {
      x: 48,
      y: groundY,
      vy: 0,
      grounded: true,
      ducking: false,
    };
    pickupsRef.current = [];
    bulletsRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    livesRef.current = MAX_LIVES;
    speedRef.current = 3.4;
    spawnTimerRef.current = 28;
    slowUntilRef.current = 0;
    slowedRef.current = false;
    duckHeldRef.current = false;
    jumpHeldRef.current = false;
    hurtUntilRef.current = 0;
    shakeRef.current = 0;
    laserChargesRef.current = 0;
    shieldChargesRef.current = 0;
    bulletsCountRef.current = 0;
    gunUnlockedRef.current = false;
    rapidUntilRef.current = 0;
    rapidActiveRef.current = false;
    invulnUntilRef.current = 0;
    invulnActiveRef.current = false;
    laserUntilRef.current = 0;
    laserUnlockedRef.current = false;
    shieldUnlockedRef.current = false;
    pausedRef.current = false;
    pauseStartedAtRef.current = 0;
    cheatGunTapsRef.current = 0;
    cheatLaserTapsRef.current = 0;
    cheatShieldTapsRef.current = 0;
    hahaUntilRef.current = 0;
    setScore(0);
    setLives(MAX_LIVES);
    setSlowed(false);
    setLaserCharges(0);
    setShieldCharges(0);
    setBulletsCount(0);
    setRapidActive(false);
    setInvulnActive(false);
    setLaserUnlocked(false);
    setShieldUnlocked(false);
    setGunUnlocked(false);
    setPaused(false);
  }, []);

  const startJump = useCallback(() => {
    const player = playerRef.current;
    const isSlow = performance.now() < slowUntilRef.current;

    if (phaseRef.current === "ready") {
      syncPhase("playing");
      player.ducking = false;
      player.vy = isSlow ? JUMP_VELOCITY_SLOW : JUMP_VELOCITY;
      player.grounded = false;
      jumpHeldRef.current = true;
      playSfx("jump");
      return;
    }

    if (phaseRef.current === "playing" && player.grounded) {
      player.ducking = false;
      player.vy = isSlow ? JUMP_VELOCITY_SLOW : JUMP_VELOCITY;
      player.grounded = false;
      jumpHeldRef.current = true;
      playSfx("jump");
      return;
    }

    if (phaseRef.current === "over") {
      resetRun();
      syncPhase("ready");
    }
  }, [resetRun, syncPhase]);

  const releaseJump = useCallback(() => {
    jumpHeldRef.current = false;
    const player = playerRef.current;
    if (!player.grounded && player.vy < 0) {
      player.vy *= JUMP_CUT;
    }
  }, []);

  const fireLaser = useCallback(() => {
    if (phaseRef.current !== "playing" || pausedRef.current) return;
    if (laserChargesRef.current <= 0) return;
    if (performance.now() < laserUntilRef.current) return;

    laserChargesRef.current -= 1;
    setLaserCharges(laserChargesRef.current);
    laserUntilRef.current = performance.now() + LASER_DURATION_MS;
    playSfx("laser");

    const player = playerRef.current;
    const beamY = player.y + PLAYER_H * 0.45;
    pickupsRef.current = pickupsRef.current.filter((p) => {
      const inFront = p.x + p.w / 2 > player.x + PLAYER_W * 0.5;
      const nearBeam = Math.abs(p.y + p.h / 2 - beamY) < 42;
      if (inFront && nearBeam && (p.kind === "toxic" || p.kind === "slow")) {
        for (let i = 0; i < 6; i++) {
          particlesRef.current.push({
            x: p.x + p.w / 2,
            y: p.y + p.h / 2,
            vx: (Math.random() - 0.3) * 3,
            vy: (Math.random() - 0.5) * 3,
            life: 1,
            maxLife: 1,
            size: 1.5 + Math.random() * 2,
            color: p.kind === "toxic" ? "#F24F26" : "#FFB605",
          });
        }
        return false;
      }
      return true;
    });
  }, []);

  const activateShield = useCallback(() => {
    if (phaseRef.current !== "playing" || pausedRef.current) return;
    if (shieldChargesRef.current <= 0) return;
    if (performance.now() < invulnUntilRef.current) return;

    shieldChargesRef.current -= 1;
    setShieldCharges(shieldChargesRef.current);
    invulnUntilRef.current = performance.now() + INVULN_DURATION_MS;
    setInvulnActive(true);
    playSfx("shield");
  }, []);

  const fireGun = useCallback(() => {
    if (phaseRef.current !== "playing" || pausedRef.current) return;
    if (!gunUnlockedRef.current) return;

    const powered = performance.now() < rapidUntilRef.current;
    if (!powered) {
      if (bulletsCountRef.current <= 0) {
        playSfx("empty");
        return;
      }
      bulletsCountRef.current -= 1;
      setBulletsCount(bulletsCountRef.current);
    }

    const player = playerRef.current;
    // Atira agachado ou em pé (S + D funciona com arma desbloqueada)
    const ducking = duckHeldRef.current && player.grounded;
    const bodyTop = ducking ? player.y + (PLAYER_H - PLAYER_DUCK_H) : player.y;
    const bodyH = ducking ? PLAYER_DUCK_H : PLAYER_H;
    const muzzleY = bodyTop + bodyH * 0.42;
    const muzzleX = player.x + PLAYER_W + 2;
    const offsets = powered ? [-12, 0, 12] : [0];

    for (const dy of offsets) {
      bulletsRef.current.push({
        x: muzzleX,
        y: muzzleY + dy,
        vx: BULLET_SPEED,
        w: powered ? 11 : 10,
        h: powered ? 5 : 4,
        powered,
      });
    }
    playSfx("shoot");
  }, []);

  const flashHaha = useCallback(() => {
    hahaUntilRef.current = performance.now() + HAHA_DURATION_MS;
    playSfx("crystal");
  }, []);

  const cheatUnlockGun = useCallback(() => {
    if (gunUnlockedRef.current) return false;
    gunUnlockedRef.current = true;
    bulletsCountRef.current += GUN_START_AMMO;
    setGunUnlocked(true);
    setBulletsCount(bulletsCountRef.current);
    flashHaha();
    return true;
  }, [flashHaha]);

  const cheatUnlockLaser = useCallback(() => {
    if (laserUnlockedRef.current) return false;
    laserUnlockedRef.current = true;
    laserChargesRef.current += 1;
    setLaserUnlocked(true);
    setLaserCharges(laserChargesRef.current);
    flashHaha();
    return true;
  }, [flashHaha]);

  const cheatUnlockShield = useCallback(() => {
    if (shieldUnlockedRef.current) return false;
    shieldUnlockedRef.current = true;
    shieldChargesRef.current += 1;
    setShieldUnlocked(true);
    setShieldCharges(shieldChargesRef.current);
    flashHaha();
    return true;
  }, [flashHaha]);

  const togglePause = useCallback(() => {
    if (phaseRef.current !== "playing") return;

    if (!pausedRef.current) {
      pausedRef.current = true;
      pauseStartedAtRef.current = performance.now();
      jumpHeldRef.current = false;
      duckHeldRef.current = false;
      setPaused(true);
      return;
    }

    const delta = performance.now() - pauseStartedAtRef.current;
    if (slowUntilRef.current > 0) slowUntilRef.current += delta;
    if (invulnUntilRef.current > 0) invulnUntilRef.current += delta;
    if (laserUntilRef.current > 0) laserUntilRef.current += delta;
    if (hurtUntilRef.current > 0) hurtUntilRef.current += delta;
    if (hahaUntilRef.current > 0) hahaUntilRef.current += delta;
    if (rapidUntilRef.current > 0) rapidUntilRef.current += delta;
    pausedRef.current = false;
    pauseStartedAtRef.current = 0;
    setPaused(false);
  }, []);

  const start = useCallback(() => {
    resetRun();
    syncPhase("ready");
    canvasRef.current?.focus();
    if (isGameAudioEnabled()) startMusic();
  }, [resetRun, syncPhase]);

  const toggleSound = useCallback(() => {
    const next = !isGameAudioEnabled();
    setGameAudioEnabled(next);
    setSoundOn(next);
    if (next && (phaseRef.current === "playing" || phaseRef.current === "ready")) {
      startMusic();
    }
  }, []);

  useEffect(() => {
    (Object.keys(PICKUP_SRC) as PickupKind[]).forEach((kind) => {
      const img = new window.Image();
      // cache-bust assets que mudam com frequência (balas)
      const bust =
        kind === "ammo" || kind === "ammoPower" ? `?v=${Date.now()}` : "";
      img.src = `${PICKUP_SRC[kind]}${bust}`;
      imagesRef.current[kind] = img;
    });

    const stored = Number(window.localStorage.getItem("origem-potion-best") || 0);
    if (!Number.isNaN(stored)) {
      bestRef.current = stored;
    }

    const preferSound = loadGameAudioPreference();
    if (preferSound) setGameAudioEnabled(true);

    // Estado lido do navegador: aplicado no próximo quadro, fora do corpo do efeito.
    const frame = requestAnimationFrame(() => {
      setBest(bestRef.current);
      setSoundOn(preferSound);
    });

    return () => {
      cancelAnimationFrame(frame);
      stopMusic();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = parent.clientWidth;
      const height = 188;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (phaseRef.current !== "playing") {
        playerRef.current.y = height - GROUND_PAD - PLAYER_H;
        playerRef.current.vy = 0;
        playerRef.current.grounded = true;
        playerRef.current.ducking = false;
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const drawPlayer = (
      x: number,
      y: number,
      frame: number,
      isSlow: boolean,
      ducking: boolean,
      hurt: boolean,
      invuln: boolean,
      hasGun: boolean,
    ) => {
      if (invuln && Math.floor(frame / 3) % 2 === 0) return;

      const bob =
        Math.sin(frame / 6) *
        (playerRef.current.grounded && !ducking ? 1.2 : 0);
      const body = invuln
        ? "#fff6a8"
        : hurt
          ? "#ffb0a0"
          : isSlow
            ? "#ffe08a"
            : "#e8e9eb";
      const accent = invuln
        ? "#76B900"
        : hurt
          ? "#F24F26"
          : isSlow
            ? "#FFB605"
            : "#76B900";
      const h = ducking ? PLAYER_DUCK_H : PLAYER_H;
      const drawY = ducking ? y + (PLAYER_H - PLAYER_DUCK_H) : y;
      const tilt = hurt ? Math.sin(performance.now() / 28) * 0.35 : 0;

      ctx.save();
      ctx.translate(x + PLAYER_W / 2, drawY + h / 2);
      ctx.rotate(tilt);
      ctx.translate(-(x + PLAYER_W / 2), -(drawY + h / 2));

      if (ducking) {
        ctx.fillStyle = body;
        ctx.fillRect(x + 4, drawY + 4 + bob, 20, 10);
        ctx.fillStyle = accent;
        ctx.fillRect(x + 8, drawY + 6 + bob, 10, 4);
        ctx.fillStyle = body;
        ctx.fillRect(x + 6, drawY + 12 + bob, 16, h - 12);
        if (hasGun) {
          ctx.fillStyle = "#6a6d75";
          ctx.fillRect(x + 20, drawY + 8 + bob, 12, 4);
          ctx.fillStyle = "#9aa0aa";
          ctx.fillRect(x + 30, drawY + 9 + bob, 4, 2);
        }
        ctx.restore();
        return;
      }

      ctx.fillStyle = body;
      ctx.fillRect(x + 8, drawY + 2 + bob, 12, 8);
      ctx.fillStyle = accent;
      ctx.fillRect(x + 10, drawY + 6 + bob, 8, 3);
      ctx.fillStyle = body;
      ctx.fillRect(x + 6, drawY + 10 + bob, 16, 14);
      ctx.fillStyle = accent;
      ctx.fillRect(x + 9, drawY + 14 + bob, 10, 6);
      ctx.fillStyle = body;
      const leg = playerRef.current.grounded ? Math.floor(frame / 5) % 2 : 0;
      ctx.fillRect(x + 8, drawY + 24 + bob, 5, 10);
      ctx.fillRect(
        x + 15,
        drawY + 24 + bob + (leg ? 2 : 0),
        5,
        10 - (leg ? 2 : 0),
      );
      if (hasGun) {
        ctx.fillStyle = "#6a6d75";
        ctx.fillRect(x + 20, drawY + 14 + bob, 14, 5);
        ctx.fillStyle = "#9aa0aa";
        ctx.fillRect(x + 32, drawY + 15 + bob, 5, 3);
        ctx.fillStyle = "#4a4d55";
        ctx.fillRect(x + 22, drawY + 19 + bob, 3, 5);
      } else {
        ctx.fillStyle = accent;
        ctx.fillRect(x + 20, drawY + 12 + bob, 6, 8);
      }
      ctx.restore();
    };

    const drawPickup = (p: Pickup) => {
      const img = imagesRef.current[p.kind];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, p.x, p.y, p.w, p.h);
        return;
      }
      if (p.kind === "ammo") {
        ctx.fillStyle = "#c9a227";
        ctx.fillRect(p.x + 2, p.y + 8, 16, 10);
        ctx.fillStyle = "#e8e9eb";
        ctx.fillRect(p.x + 4, p.y + 10, 4, 6);
        return;
      }
      if (p.kind === "ammoPower") {
        ctx.fillStyle = "#ff6b2d";
        ctx.fillRect(p.x + 2, p.y + 8, 16, 10);
        ctx.fillStyle = "#ffe08a";
        ctx.fillRect(p.x + 4, p.y + 10, 4, 6);
        return;
      }
      const fill =
        p.kind === "toxic"
          ? "#F24F26"
          : p.kind === "slow"
            ? "#FFB605"
            : p.kind === "heal"
              ? "#019CEC"
              : p.kind === "laserCrystal"
                ? "#c4f0ff"
                : p.kind === "shieldCrystal"
                  ? "#ffe566"
                  : "#76B900";
      ctx.fillStyle = "#e8e9eb";
      ctx.fillRect(p.x + 6, p.y, 8, 4);
      ctx.fillRect(p.x + 4, p.y + 4, 12, 4);
      ctx.fillStyle = fill;
      ctx.fillRect(p.x + 2, p.y + 10, 16, 14);
    };

    let frame = 0;
    const loop = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const groundY = height - GROUND_PAD;
      const now = pausedRef.current
        ? pauseStartedAtRef.current
        : performance.now();
      const isSlow = now < slowUntilRef.current;
      const isInvuln = now < invulnUntilRef.current;
      const isRapid = now < rapidUntilRef.current;
      if (!pausedRef.current) frame += 1;

      if (isSlow !== slowedRef.current) {
        slowedRef.current = isSlow;
        setSlowed(isSlow);
      }
      if (isInvuln !== invulnActiveRef.current) {
        invulnActiveRef.current = isInvuln;
        setInvulnActive(isInvuln);
      }
      if (isRapid !== rapidActiveRef.current) {
        rapidActiveRef.current = isRapid;
        setRapidActive(isRapid);
      }

      ctx.clearRect(0, 0, width, height);

      const shakeX =
        shakeRef.current > 0 ? (Math.random() - 0.5) * shakeRef.current * 2 : 0;
      const shakeY =
        shakeRef.current > 0 ? (Math.random() - 0.5) * shakeRef.current * 2 : 0;
      if (shakeRef.current > 0) {
        shakeRef.current *= 0.86;
        if (shakeRef.current < 0.3) shakeRef.current = 0;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      ctx.fillStyle = "rgba(232,233,235,0.08)";
      ctx.fillRect(0, groundY, width, 1);
      ctx.fillStyle = "rgba(118,185,0,0.35)";
      const offset =
        phaseRef.current === "playing" || phaseRef.current === "ready"
          ? (frame * speedRef.current) % 16
          : 0;
      for (let i = -16; i < width + 16; i += 16) {
        ctx.fillRect(i - offset, groundY + 4, 8, 2);
      }

      const player = playerRef.current;

      if (phaseRef.current === "playing" && !pausedRef.current) {
        player.ducking = duckHeldRef.current && player.grounded;

        let g = GRAVITY;
        if (isSlow) g = GRAVITY_SLOW;
        else if (jumpHeldRef.current && player.vy < 0) g = GRAVITY_HOLD;
        player.vy += g;
        player.y += player.vy * (isSlow ? 0.72 : 1);
        const floor = groundY - PLAYER_H;
        if (player.y >= floor) {
          player.y = floor;
          player.vy = 0;
          player.grounded = true;
          jumpHeldRef.current = false;
        } else {
          player.grounded = false;
          player.ducking = false;
        }

        const playerH = player.ducking ? PLAYER_DUCK_H : PLAYER_H;
        const playerTop = player.ducking
          ? player.y + (PLAYER_H - PLAYER_DUCK_H)
          : player.y;

        const canPlace = (x: number, baseY: number, w: number, h: number) =>
          pickupsRef.current.every((p) => {
            const dx = Math.abs(p.x + p.w / 2 - (x + w / 2));
            const dy = Math.abs(p.baseY + p.h / 2 - (baseY + h / 2));
            return dx >= MIN_SPAWN_GAP_X || dy >= MIN_SPAWN_GAP_Y;
          });

        const unlockByScore = () => {
          if (
            !laserUnlockedRef.current &&
            scoreRef.current >= LASER_UNLOCK_AT
          ) {
            laserUnlockedRef.current = true;
            laserChargesRef.current += 1;
            setLaserUnlocked(true);
            setLaserCharges(laserChargesRef.current);
            playSfx("crystal");
          }
          if (
            !shieldUnlockedRef.current &&
            scoreRef.current >= SHIELD_UNLOCK_AT
          ) {
            shieldUnlockedRef.current = true;
            shieldChargesRef.current += 1;
            setShieldUnlocked(true);
            setShieldCharges(shieldChargesRef.current);
            playSfx("crystal");
          }
          if (!gunUnlockedRef.current && scoreRef.current >= GUN_UNLOCK_AT) {
            gunUnlockedRef.current = true;
            bulletsCountRef.current += GUN_START_AMMO;
            setGunUnlocked(true);
            setBulletsCount(bulletsCountRef.current);
            playSfx("ammo");
          }
        };

        spawnTimerRef.current -= 1;
        if (spawnTimerRef.current <= 0) {
          const spawnOne = (xBias = 0) => {
            const kind = pickPotionKind({
              gun: gunUnlockedRef.current,
              laser: laserUnlockedRef.current,
              shield: shieldUnlockedRef.current,
            });
            const isSpecial =
              kind === "ammo" ||
              kind === "ammoPower" ||
              kind === "laserCrystal" ||
              kind === "shieldCrystal";
            const h = isSpecial ? 28 : 34;
            const w = isSpecial ? 26 : 22;

            for (let attempt = 0; attempt < 8; attempt++) {
              const lane = Math.random();
              let baseY: number;
              if (lane < 0.3) {
                baseY = groundY - h - 2 - Math.random() * 8;
              } else if (lane < 0.65) {
                baseY = groundY - PLAYER_H - 22 - Math.random() * 28;
              } else {
                baseY = groundY - PLAYER_H - 48 - Math.random() * 42;
              }

              const x = width + 28 + xBias + attempt * 18 + Math.random() * 20;
              if (!canPlace(x, baseY, w, h)) continue;

              pickupsRef.current.push({
                kind,
                x,
                y: baseY,
                baseY,
                w,
                h,
                bob: Math.random() * Math.PI * 2,
                amp: isSpecial ? 3.2 : 2.5,
                freq: isSpecial ? 0.09 : 0.07,
              });
              return true;
            }
            return false;
          };

          spawnOne(0);
          if (Math.random() > 0.72) spawnOne(MIN_SPAWN_GAP_X + 10);

          spawnTimerRef.current =
            38 + Math.random() * 28 - Math.min(scoreRef.current * 0.25, 8);
        }

        speedRef.current = 3.4 + Math.min(scoreRef.current * 0.09, 3.0);
        unlockByScore();

        const next: Pickup[] = [];
        for (const potion of pickupsRef.current) {
          potion.x -= speedRef.current;
          potion.bob += potion.freq;
          if (potion.baseY < groundY - potion.h - 8) {
            potion.y = potion.baseY + Math.sin(potion.bob) * potion.amp;
          } else {
            potion.y = potion.baseY;
          }

          const hit =
            player.x < potion.x + potion.w - 4 &&
            player.x + PLAYER_W > potion.x + 4 &&
            playerTop < potion.y + potion.h - 4 &&
            playerTop + playerH > potion.y + 4;

          if (hit) {
            if (potion.kind === "laserCrystal") {
              laserChargesRef.current += 1;
              setLaserCharges(laserChargesRef.current);
              playSfx("crystal");
              continue;
            }
            if (potion.kind === "shieldCrystal") {
              shieldChargesRef.current += 1;
              setShieldCharges(shieldChargesRef.current);
              playSfx("crystal");
              continue;
            }
            if (potion.kind === "ammo") {
              bulletsCountRef.current += AMMO_CLIP_SIZE;
              setBulletsCount(bulletsCountRef.current);
              playSfx("ammo");
              continue;
            }
            if (potion.kind === "ammoPower") {
              rapidUntilRef.current = performance.now() + RAPID_DURATION_MS;
              rapidActiveRef.current = true;
              setRapidActive(true);
              playSfx("ammoPower");
              continue;
            }
            if (potion.kind === "toxic") {
              if (isInvuln) {
                // atravessa sem efeito
              } else {
                livesRef.current -= 1;
                setLives(livesRef.current);
                spawnHurtFx(player.x, player.y);
                playSfx("hurt");
                if (livesRef.current <= 0) {
                  endGame();
                }
                continue;
              }
            } else if (potion.kind === "heal") {
              livesRef.current += 1;
              setLives(livesRef.current);
              playSfx("heal");
              continue;
            } else if (potion.kind === "slow") {
              if (isInvuln) {
                // atravessa sem efeito
              } else {
                slowUntilRef.current = performance.now() + SLOW_DURATION_MS;
                setSlowed(true);
                playSfx("slow");
                continue;
              }
            } else if (potion.kind === "normal") {
              scoreRef.current += 1;
              setScore(scoreRef.current);
              playSfx("point");
              unlockByScore();
              continue;
            }
          }

          if (potion.x + potion.w < 0) {
            continue;
          }

          next.push(potion);
        }
        pickupsRef.current = next;

        // Projectiles
        const nextBullets: Bullet[] = [];
        for (const bullet of bulletsRef.current) {
          bullet.x += bullet.vx;
          let hitToxic = false;
          for (let i = pickupsRef.current.length - 1; i >= 0; i--) {
            const p = pickupsRef.current[i];
            if (p.kind !== "toxic") continue;
            const collides =
              bullet.x < p.x + p.w &&
              bullet.x + bullet.w > p.x &&
              bullet.y < p.y + p.h &&
              bullet.y + bullet.h > p.y;
            if (!collides) continue;
            hitToxic = true;
            for (let n = 0; n < 6; n++) {
              particlesRef.current.push({
                x: p.x + p.w / 2,
                y: p.y + p.h / 2,
                vx: (Math.random() - 0.3) * 3,
                vy: (Math.random() - 0.5) * 3,
                life: 1,
                maxLife: 1,
                size: 1.5 + Math.random() * 2,
                color: "#F24F26",
              });
            }
            pickupsRef.current.splice(i, 1);
            break;
          }
          if (hitToxic) continue;
          if (bullet.x > width + 20) continue;
          nextBullets.push(bullet);
        }
        bulletsRef.current = nextBullets;
      }

      for (const potion of pickupsRef.current) drawPickup(potion);

      for (const bullet of bulletsRef.current) {
        ctx.fillStyle = bullet.powered ? "#ff6b2d" : "#e8c547";
        ctx.fillRect(bullet.x, bullet.y, bullet.w, bullet.h);
        ctx.fillStyle = bullet.powered ? "#ffe08a" : "#fff6c2";
        ctx.fillRect(bullet.x + bullet.w - 3, bullet.y + 1, 3, bullet.h - 2);
      }

      // Laser beam
      if (now < laserUntilRef.current) {
        const t = 1 - (laserUntilRef.current - now) / LASER_DURATION_MS;
        const beamY = player.y + (player.ducking ? PLAYER_DUCK_H : PLAYER_H) * 0.45;
        const startX = player.x + PLAYER_W;
        ctx.save();
        ctx.globalAlpha = 0.85 * (1 - t * 0.5);
        ctx.strokeStyle = "#7de8ff";
        ctx.lineWidth = 4 - t * 2;
        ctx.shadowColor = "#019CEC";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(startX, beamY);
        ctx.lineTo(width + 10, beamY + Math.sin(frame / 2) * 2);
        ctx.stroke();
        ctx.strokeStyle = "#e8fbff";
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(startX, beamY);
        ctx.lineTo(width + 10, beamY);
        ctx.stroke();
        ctx.restore();
      }

      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        if (!pausedRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.12;
          p.life -= 0.045;
        }
        if (p.life <= 0) continue;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        ctx.globalAlpha = 1;
        nextParticles.push(p);
      }
      particlesRef.current = nextParticles;

      const isHurt = now < hurtUntilRef.current;
      drawPlayer(
        player.x,
        player.y,
        frame,
        isSlow,
        player.ducking,
        isHurt,
        isInvuln,
        gunUnlockedRef.current,
      );

      const livesLeft = Math.max(0, livesRef.current);
      const pips = Math.min(livesLeft, 8);
      for (let i = 0; i < Math.max(pips, MAX_LIVES); i++) {
        ctx.fillStyle = i < livesLeft ? "#76B900" : "rgba(232,233,235,0.15)";
        ctx.fillRect(
          width - 14 - (Math.max(pips, MAX_LIVES) - 1 - i) * 12,
          10,
          8,
          8,
        );
      }

      // Charge indicators removed — count aparece na legenda dos cristais

      if (isSlow) {
        ctx.fillStyle = "#FFB605";
        ctx.font = "10px monospace";
        const left = Math.max(0, (slowUntilRef.current - now) / 1000);
        ctx.fillText(`LENTO ${left.toFixed(1)}s`, 14, height - 8);
      } else if (isInvuln) {
        ctx.fillStyle = "#ffe566";
        ctx.font = "10px monospace";
        const left = Math.max(0, (invulnUntilRef.current - now) / 1000);
        ctx.fillText(`IMORTAL ${left.toFixed(1)}s`, 14, height - 8);
      } else if (isRapid) {
        ctx.fillStyle = "#ff6b2d";
        ctx.font = "10px monospace";
        const left = Math.max(0, (rapidUntilRef.current - now) / 1000);
        ctx.fillText(`TRIPLO ${left.toFixed(1)}s`, 14, height - 8);
      }

      ctx.font = "12px monospace";
      if (phaseRef.current === "idle") {
        ctx.fillStyle = "#e8e9eb";
        ctx.fillText("ORIGEM RUNNER", 14, 22);
        ctx.fillStyle = "#8b8e96";
        ctx.font = "10px monospace";
        ctx.fillText("Start · W pulo · S agachar", 14, 40);
      } else if (phaseRef.current === "ready") {
        ctx.fillStyle = "#76B900";
        ctx.fillText("APERTE W PARA COMEÇAR", 14, 28);
      } else if (phaseRef.current === "playing" && pausedRef.current) {
        ctx.fillStyle = "rgba(14,15,18,0.55)";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "#e8e9eb";
        ctx.font = "12px monospace";
        ctx.fillText("PAUSADO", 14, 28);
        ctx.fillStyle = "#76B900";
        ctx.fillText("SPACE para continuar", 14, 46);
      } else if (phaseRef.current === "over") {
        ctx.fillStyle = "#e8e9eb";
        ctx.fillText(`GAME OVER · ${scoreRef.current} pts`, 14, 28);
        ctx.fillStyle = "#76B900";
        ctx.fillText("W ou Restart", 14, 46);
      }

      if (now < hahaUntilRef.current) {
        const life = (hahaUntilRef.current - now) / HAHA_DURATION_MS;
        const rise = (1 - life) * 18;
        ctx.save();
        ctx.globalAlpha = Math.min(1, life * 1.4);
        ctx.fillStyle = "#76B900";
        ctx.font = "bold 22px monospace";
        ctx.fillText("HAHAHA", width / 2 - 48, height / 2 - 10 - rise);
        ctx.restore();
      }

      ctx.restore();

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [endGame, spawnHurtFx, syncPhase]);

  useEffect(() => {
    const isDuckKey = (event: KeyboardEvent) =>
      event.code === "KeyS" || event.key === "s" || event.key === "S";

    const isJumpKey = (event: KeyboardEvent) =>
      event.code === "KeyW" || event.key === "w" || event.key === "W";

    const isLaserKey = (event: KeyboardEvent) =>
      event.code === "KeyF" || event.key === "f" || event.key === "F";

    const isShieldKey = (event: KeyboardEvent) =>
      event.code === "KeyA" || event.key === "a" || event.key === "A";

    const isGunKey = (event: KeyboardEvent) =>
      event.code === "KeyD" || event.key === "d" || event.key === "D";

    const isPauseKey = (event: KeyboardEvent) =>
      event.code === "Space" || event.key === " ";

    const canCheat =
      () => phaseRef.current === "playing" || phaseRef.current === "ready";

    const onKeyDown = (event: KeyboardEvent) => {
      if (isPauseKey(event)) {
        if (phaseRef.current === "playing" && !event.repeat) {
          event.preventDefault();
          togglePause();
        }
        return;
      }
      if (pausedRef.current) return;
      if (isDuckKey(event)) {
        if (phaseRef.current === "playing" || phaseRef.current === "ready") {
          event.preventDefault();
          duckHeldRef.current = true;
        }
        return;
      }

      // Segredos: S + tecla × 17 — só conta se a habilidade ainda não foi liberada
      // (com habilidade liberada, S + D/F/A dispara normalmente agachado)
      if (duckHeldRef.current && canCheat() && !event.repeat) {
        if (isLaserKey(event) && !laserUnlockedRef.current) {
          event.preventDefault();
          cheatLaserTapsRef.current += 1;
          cheatGunTapsRef.current = 0;
          cheatShieldTapsRef.current = 0;
          if (cheatLaserTapsRef.current >= CHEAT_TAPS) {
            cheatLaserTapsRef.current = 0;
            cheatUnlockLaser();
          }
          return;
        }
        if (isGunKey(event) && !gunUnlockedRef.current) {
          event.preventDefault();
          cheatGunTapsRef.current += 1;
          cheatLaserTapsRef.current = 0;
          cheatShieldTapsRef.current = 0;
          if (cheatGunTapsRef.current >= CHEAT_TAPS) {
            cheatGunTapsRef.current = 0;
            cheatUnlockGun();
          }
          return;
        }
        if (isShieldKey(event) && !shieldUnlockedRef.current) {
          event.preventDefault();
          cheatShieldTapsRef.current += 1;
          cheatGunTapsRef.current = 0;
          cheatLaserTapsRef.current = 0;
          if (cheatShieldTapsRef.current >= CHEAT_TAPS) {
            cheatShieldTapsRef.current = 0;
            cheatUnlockShield();
          }
          return;
        }
      }

      if (isLaserKey(event)) {
        if (phaseRef.current === "playing" && !event.repeat) {
          event.preventDefault();
          fireLaser();
        }
        return;
      }
      if (isShieldKey(event)) {
        if (phaseRef.current === "playing" && !event.repeat) {
          event.preventDefault();
          activateShield();
        }
        return;
      }
      if (isGunKey(event)) {
        if (phaseRef.current === "playing" && !event.repeat) {
          event.preventDefault();
          fireGun();
        }
        return;
      }
      if (!isJumpKey(event)) return;
      if (phaseRef.current === "idle") return;
      if (event.repeat) return;
      event.preventDefault();
      startJump();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (isDuckKey(event)) {
        duckHeldRef.current = false;
        cheatGunTapsRef.current = 0;
        cheatLaserTapsRef.current = 0;
        cheatShieldTapsRef.current = 0;
        return;
      }
      if (isJumpKey(event)) {
        event.preventDefault();
        releaseJump();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    activateShield,
    cheatUnlockGun,
    cheatUnlockLaser,
    cheatUnlockShield,
    fireGun,
    fireLaser,
    releaseJump,
    startJump,
    togglePause,
  ]);

  const livesLeft = lives;

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0e0f12]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
            Easter egg
          </p>
          <p className="mt-1 text-sm text-foreground/90">
            Potion Runner — pule, colete e desvie
            {slowed ? (
              <span className="ml-2 text-[#FFB605]">· LENTO</span>
            ) : null}
            {invulnActive ? (
              <span className="ml-2 text-[#ffe566]">· IMORTAL</span>
            ) : null}
            {rapidActive ? (
              <span className="ml-2 text-[#ff6b2d]">· TRIPLO</span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="font-mono text-[11px] text-muted">
            <span className="text-foreground">{score}</span> pts
            <span className="mx-2 text-white/20">·</span>
            melhor <span className="text-accent">{best}</span>
            <span className="mx-2 text-white/20">·</span>
            vidas <span className="text-foreground">{livesLeft}</span>
            {paused ? (
              <>
                <span className="mx-2 text-white/20">·</span>
                <span className="text-foreground">pausado</span>
              </>
            ) : null}
          </div>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className={`rounded border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
              soundOn
                ? "border-accent/50 bg-accent/15 text-accent"
                : "border-white/15 text-muted hover:text-foreground"
            }`}
          >
            Som {soundOn ? "on" : "off"}
          </button>
          {phase === "idle" || phase === "over" ? (
            <button
              type="button"
              onClick={start}
              className="bg-accent px-4 py-2 font-mono text-xs font-semibold tracking-wide text-background transition-transform hover:scale-[1.03]"
            >
              {phase === "over" ? "Restart" : "Start"}
            </button>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              W pulo · S agachar · Space pause
              {laserUnlocked ? " · F laser" : ""}
              {shieldUnlocked ? " · A imortal" : ""}
              {gunUnlocked ? " · D tiro" : ""}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-b border-white/5 px-4 py-2.5 font-mono text-[10px] text-muted">
        <LegendItem src="/img/pocao.svg" label="+1 pt" />
        <LegendItem src="/img/pocao_01.svg" label="-1 vida" />
        <LegendItem src="/img/pocao_02.svg" label="lento 2s" />
        <LegendItem src="/img/pocao_03.svg" label="+1 vida · rara" />
        {laserUnlocked ? (
          <LegendItem
            src="/img/cristal_01.svg"
            label="laser (F)"
            count={laserCharges}
          />
        ) : null}
        {shieldUnlocked ? (
          <LegendItem
            src="/img/cristal_02.svg"
            label="imortal (A)"
            count={shieldCharges}
          />
        ) : null}
        {gunUnlocked ? (
          <LegendItem
            src="/img/bala_01.svg"
            label="tiro (D)"
            count={bulletsCount}
          />
        ) : null}
        {gunUnlocked ? (
          <LegendItem src="/img/bala_02.svg" label="triplo 10s" />
        ) : null}
      </div>

      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="Potion Runner"
        onClick={() => {
          if (phase === "idle") start();
          else if (phase === "over") startJump();
          else if (paused) togglePause();
          else startJump();
        }}
        className="block w-full cursor-pointer outline-none"
      />
    </div>
  );
}

function LegendItem({
  src,
  label,
  count,
}: {
  src: string;
  label: string;
  count?: number;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="relative inline-flex">
        <NextImage
          src={src}
          alt=""
          width={14}
          height={22}
          className="h-5 w-auto"
        />
        {typeof count === "number" ? (
          <span className="absolute -right-1.5 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-sm bg-[#0e0f12] px-0.5 font-mono text-[9px] leading-none text-accent ring-1 ring-white/20">
            {count}
          </span>
        ) : null}
      </span>
      <span>{label}</span>
    </span>
  );
}
