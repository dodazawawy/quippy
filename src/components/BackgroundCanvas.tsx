"use client";
import { useEffect, useRef, memo } from "react";

interface BlobDef {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  c: string;
}

interface BlobSprite extends BlobDef {
  sprite: HTMLCanvasElement;
}

interface ConfettiPiece {
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  rot: number;
  color: string;
}

interface GrainDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const BLOB_DEFS: BlobDef[] = [
  { x: 120, y: 120, r: 150, vx: 0.18, vy: 0.12, c: "rgba(255,77,216,0.18)" },
  { x: 520, y: 180, r: 180, vx: -0.14, vy: 0.16, c: "rgba(77,215,255,0.16)" },
  { x: 260, y: 520, r: 220, vx: 0.12, vy: -0.15, c: "rgba(124,92,255,0.16)" },
  { x: 820, y: 560, r: 170, vx: -0.16, vy: -0.11, c: "rgba(251,191,36,0.10)" },
];

// Pre-render each blob to an offscreen canvas once — drawImage is a GPU blit
function makeBlobSprites(): BlobSprite[] {
  return BLOB_DEFS.map((def) => {
    const oc = document.createElement("canvas");
    oc.width = def.r * 2;
    oc.height = def.r * 2;
    const octx = oc.getContext("2d")!;
    const grad = octx.createRadialGradient(def.r, def.r, 0, def.r, def.r, def.r);
    grad.addColorStop(0, def.c);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    octx.fillStyle = grad;
    octx.beginPath();
    octx.arc(def.r, def.r, def.r, 0, Math.PI * 2);
    octx.fill();
    return { ...def, sprite: oc };
  });
}

function makeConfetti(): ConfettiPiece[] {
  const colors = ["#ff4dd8", "#4dd7ff", "#fbbf24", "#7c5cff", "#22c55e"];
  return Array.from({ length: 48 }, (_, i) => ({
    x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1200),
    y: Math.random() * (typeof window !== "undefined" ? window.innerHeight : 800),
    size: 5 + (i % 6),
    speed: 0.35 + (i % 7) * 0.05,
    drift: 0.6 + (i % 5) * 0.12,
    rot: (i % 12) * 0.3,
    color: colors[i % colors.length],
  }));
}

// Linear grain — no sin/cos per dot per frame
function makeGrain(w: number, h: number): GrainDot[] {
  const count = Math.floor((w * h) / 18000);
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
  }));
}

function BackgroundCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const blobs = makeBlobSprites();
    const confetti = makeConfetti();
    let grain: GrainDot[] = [];
    let pointer = { x: 0, y: 0 };
    let rafId: number;

    // Cached geometry — rebuilt only on resize, never read inside RAF
    let w = 0, h = 0, dpr = 1;
    let bgGradient: CanvasGradient | null = null;

    function buildCache() {
      dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      canvas!.style.width = "100%";
      canvas!.style.height = "100%";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgGradient = ctx.createLinearGradient(0, 0, 0, h);
      bgGradient.addColorStop(0, "#1b1145");
      bgGradient.addColorStop(1, "#2a1b6a");
      grain = makeGrain(w, h);
    }

    function onPointer(e: PointerEvent) { pointer = { x: e.clientX, y: e.clientY }; }

    buildCache();
    pointer = { x: w / 2, y: h / 2 };
    window.addEventListener("resize", buildCache);
    window.addEventListener("pointermove", onPointer);

    function draw(timeMs: number) {
      ctx.clearRect(0, 0, w, h);

      // Background — cached gradient, no allocation
      ctx.fillStyle = bgGradient!;
      ctx.fillRect(0, 0, w, h);

      // Blobs — drawImage is a GPU texture blit, zero JS gradient work
      const px = pointer.x / Math.max(1, w) - 0.5;
      const py = pointer.y / Math.max(1, h) - 0.5;
      for (const b of blobs) {
        b.x += b.vx; b.y += b.vy;
        if (b.x < -b.r) b.x = w + b.r;
        if (b.x > w + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = h + b.r;
        if (b.y > h + b.r) b.y = -b.r;
        const ox = px * 18, oy = py * 18;
        ctx.drawImage(b.sprite, b.x + ox - b.r, b.y + oy - b.r);
      }

      // Confetti — 1 save/restore pair + setTransform replaces 48 pairs
      ctx.save();
      ctx.globalAlpha = 0.55;
      for (const p of confetti) {
        p.y += p.speed;
        if (p.y > h + 20) p.y = -20;
        const sway = Math.sin(timeMs / 700 + p.x * 0.01) * p.drift;
        const cx = (p.x + sway + w) % w;
        const angle = Math.sin(timeMs / 900 + p.rot) * 0.6;
        const c = Math.cos(angle), s = Math.sin(angle);
        ctx.setTransform(c * dpr, s * dpr, -s * dpr, c * dpr, cx * dpr, p.y * dpr);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
      }
      ctx.restore();

      // Grain — linear movement, no trig
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      for (const g of grain) {
        g.x += g.vx; g.y += g.vy;
        if (g.x < 0) g.x = w; else if (g.x > w) g.x = 0;
        if (g.y < 0) g.y = h; else if (g.y > h) g.y = 0;
        ctx.fillRect(g.x, g.y, 1, 1);
      }

      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", buildCache);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none"
    />
  );
}

export default memo(BackgroundCanvas);
