"use client";
import { useEffect, useRef } from "react";

const BLOBS = [
  { x: 120, y: 120, r: 150, vx: 0.18, vy: 0.12, c: "rgba(255,77,216,0.18)" },
  { x: 520, y: 180, r: 180, vx: -0.14, vy: 0.16, c: "rgba(77,215,255,0.16)" },
  { x: 260, y: 520, r: 220, vx: 0.12, vy: -0.15, c: "rgba(124,92,255,0.16)" },
  { x: 820, y: 560, r: 170, vx: -0.16, vy: -0.11, c: "rgba(251,191,36,0.10)" },
];

function makeConfetti() {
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

function makeDoodles() {
  const w = typeof window !== "undefined" ? window.innerWidth : 1200;
  const h = typeof window !== "undefined" ? window.innerHeight : 800;
  const colors = ["#ff4dd8", "#4dd7ff", "#fbbf24", "#7c5cff", "#22c55e"];
  return Array.from({ length: 9 }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    width: 220 + Math.random() * 260,
    height: 38 + Math.random() * 34,
    speed: 0.12 + Math.random() * 0.12,
    color: colors[i % colors.length],
    knots: Array.from({ length: 6 }, (__, k) => ({
      t: k / 5,
      phase: Math.random() * Math.PI * 2,
      amp: 0.6 + Math.random() * 0.6,
    })),
    seed: Math.random() * 1000,
    vx: (Math.random() < 0.5 ? -1 : 1) * (0.22 + Math.random() * 0.22),
    vy: (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.18),
  }));
}

export default function BackgroundCanvas() {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const blobs = BLOBS.map((b) => ({ ...b }));
    const confetti = makeConfetti();
    const doodles = makeDoodles();
    let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let rafId;

    stateRef.current = { blobs, confetti, doodles };

    function resize() {
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onPointer(e) { pointer = { x: e.clientX, y: e.clientY }; }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer);

    function draw(timeMs) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Base gradient
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#1b1145");
      g.addColorStop(1, "#2a1b6a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Blobs
      const px = pointer.x / Math.max(1, w) - 0.5;
      const py = pointer.y / Math.max(1, h) - 0.5;
      for (const b of blobs) {
        b.x += b.vx; b.y += b.vy;
        if (b.x < -b.r) b.x = w + b.r;
        if (b.x > w + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = h + b.r;
        if (b.y > h + b.r) b.y = -b.r;
        const ox = px * 18, oy = py * 18;
        const rad = ctx.createRadialGradient(b.x+ox,b.y+oy,0,b.x+ox,b.y+oy,b.r);
        rad.addColorStop(0, b.c);
        rad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(b.x+ox, b.y+oy, b.r, 0, Math.PI*2);
        ctx.fill();
      }

      // Doodles
      ctx.save();
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = 0.35;
      const t = timeMs / 1000;
      for (const s of doodles) {
        s.x += s.vx + Math.sin(timeMs/1500+s.seed)*s.speed;
        s.y += s.vy + Math.cos(timeMs/1800+s.seed)*0.04;
        const hw = s.width/2, pad = 40;
        if (s.x - hw < -pad) { s.x = -pad+hw; s.vx *= -1; }
        else if (s.x + hw > w+pad) { s.x = w+pad-hw; s.vx *= -1; }
        if (s.y - s.height < -pad) { s.y = -pad+s.height; s.vy *= -1; }
        else if (s.y + s.height > h+pad) { s.y = h+pad-s.height; s.vy *= -1; }

        const x0 = s.x - s.width/2, y0 = s.y;
        ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.strokeStyle = s.color;
        ctx.beginPath();
        for (let i = 0; i < s.knots.length; i++) {
          const k = s.knots[i];
          const x = x0 + k.t*s.width;
          const wave = Math.sin(t*1.2+k.phase)*(s.height*0.55)*k.amp + Math.sin(t*0.7+k.phase*1.7)*(s.height*0.25);
          const y = y0+wave;
          if (i === 0) { ctx.moveTo(x,y); }
          else {
            const prev = s.knots[i-1];
            const px2 = x0+prev.t*s.width;
            const pwave = Math.sin(t*1.2+prev.phase)*(s.height*0.55)*prev.amp + Math.sin(t*0.7+prev.phase*1.7)*(s.height*0.25);
            const py2 = y0+pwave;
            ctx.quadraticCurveTo(px2,py2,(px2+x)/2,(py2+y)/2);
          }
        }
        ctx.stroke();
      }
      ctx.restore();

      // Confetti
      ctx.save();
      ctx.globalAlpha = 0.55;
      for (const p of confetti) {
        p.y += p.speed;
        if (p.y > h+20) p.y = -20;
        const sway = Math.sin(timeMs/700+p.x*0.01)*p.drift;
        const cx = (p.x+sway+w)%w;
        ctx.save();
        ctx.translate(cx, p.y);
        ctx.rotate(Math.sin(timeMs/900+p.rot)*0.6);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*0.55);
        ctx.restore();
      }
      ctx.restore();

      // Grain
      const grainCount = Math.floor((w*h)/18000);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      for (let i = 0; i < grainCount; i++) {
        const gx = (Math.sin(i*999+timeMs/900)*0.5+0.5)*w;
        const gy = (Math.cos(i*777+timeMs/800)*0.5+0.5)*h;
        ctx.fillRect(gx,gy,1,1);
      }

      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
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
