"use client";

import React, { useEffect, useRef } from "react";

interface CyberBackgroundProps {
  isDark: boolean;
  variant?: "hero" | "workspace";
}

interface StarParticle {
  x: number;
  y: number;
  z: number;
  color: string;
}

export default function CyberBackground({
  isDark,
  variant = "workspace",
}: CyberBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let t = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.tx = (e.clientX / width - 0.5) * 90;
      mouseRef.current.ty = (e.clientY / height - 0.5) * 65;
    };
    window.addEventListener("mousemove", onMouseMove);

    // 3D Warp-Speed Depth Particles rushing continuously toward viewer
    const colors = isDark
      ? ["#8B5CF6", "#00F0FF", "#F59E0B", "#EC4899"]
      : ["#7C3AED", "#0891B2", "#D97706", "#DB2777"];

    const particleCount = variant === "hero" ? 85 : 48;
    const particles: StarParticle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: ((Math.sin(i * 19.19) * 0.5) * width) * 1.4,
      y: ((Math.cos(i * 37.73) * 0.5) * height) * 1.4,
      z: ((i / particleCount) * 1200) + 60,
      color: colors[i % colors.length],
    }));

    const render = () => {
      t += variant === "hero" ? 0.014 : 0.009;
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.045;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.045;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + mouseRef.current.x * 0.8;
      const cy = height * 0.48 + mouseRef.current.y * 0.8;
      const intensity = variant === "hero" ? 1 : 0.52;

      // 1. CONTINUOUS INFINITE 3D HEXAGONAL HYPERSPACE TUNNEL (Optical Depth Illusion)
      const ringCount = 14;
      const maxDepth = 1100;
      const sides = 6;

      for (let i = 0; i < ringCount; i++) {
        // Depth loops seamlessly from far (1100) to near (10)
        const rawZ = ((i * (maxDepth / ringCount) - t * 145) % maxDepth + maxDepth) % maxDepth + 20;
        const scale = 320 / rawZ;
        const radius = 190 * scale;

        if (radius > Math.max(width, height) * 1.35) continue;

        const alpha = Math.min(1, (1 - rawZ / maxDepth) * 0.52) * intensity;
        const twist = t * 0.45 + rawZ * 0.0022;
        const shiftX = Math.sin(rawZ * 0.004 + t * 0.8) * 34 * scale;
        const shiftY = Math.cos(rawZ * 0.003 + t * 0.6) * 24 * scale;

        ctx.beginPath();
        for (let s = 0; s <= sides; s++) {
          const angle = (s / sides) * Math.PI * 2 + twist;
          const px = cx + shiftX + Math.cos(angle) * radius;
          const py = cy + shiftY + Math.sin(angle) * radius;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(0, 240, 255, ${(alpha * (isDark ? 0.72 : 0.42)).toFixed(3)})`
            : i % 3 === 1
            ? `rgba(139, 92, 246, ${(alpha * (isDark ? 0.85 : 0.45)).toFixed(3)})`
            : `rgba(245, 158, 11, ${(alpha * (isDark ? 0.42 : 0.25)).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.7, scale * 1.15);
        ctx.stroke();
      }

      // 2. COUNTER-ROTATING MOIRÉ OPTICAL-ILLUSION INTERFERENCE RINGS
      const moireCenters = [
        { ox: cx - 18, oy: cy, rot: t * 0.55, color: isDark ? "rgba(139,92,246,0.16)" : "rgba(124,58,237,0.12)" },
        { ox: cx + 18, oy: cy, rot: -t * 0.55, color: isDark ? "rgba(0,240,255,0.14)" : "rgba(6,182,212,0.1)" },
      ];

      moireCenters.forEach((m) => {
        ctx.save();
        ctx.translate(m.ox, m.oy);
        ctx.rotate(m.rot);
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 1;
        for (let r = 80; r <= 420; r += 48) {
          ctx.beginPath();
          ctx.ellipse(0, 0, r, r * 0.42, 0.35, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      });

      // 3. CONTINUOUS FLOWING 3D RIBBON WAVES WITH TRAVELING PHOTONS
      const waveCount = variant === "hero" ? 3 : 2;
      for (let w = 0; w < waveCount; w++) {
        ctx.beginPath();
        const baseY = height * (0.3 + w * 0.22);
        for (let x = -30; x <= width + 30; x += 22) {
          const y =
            baseY +
            Math.sin(x * 0.0032 + t * (1.8 + w * 0.4) + w * 1.7) * (52 + w * 14) +
            Math.cos(x * 0.006 - t * 1.1 + w) * 20;
          if (x === -30) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const grad = ctx.createLinearGradient(0, 0, width, 0);
        grad.addColorStop(0, "rgba(139, 92, 246, 0)");
        grad.addColorStop(0.28, `rgba(139, 92, 246, ${(0.34 * intensity).toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(0, 240, 255, ${(0.32 * intensity).toFixed(2)})`);
        grad.addColorStop(0.8, `rgba(245, 158, 11, ${(0.22 * intensity).toFixed(2)})`);
        grad.addColorStop(1, "rgba(0, 240, 255, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // 4. 3D WARP-SPEED DEPTH PARTICLES STREAKING OUTWARD
      particles.forEach((p) => {
        const prevZ = p.z;
        p.z -= variant === "hero" ? 6.5 : 3.8;
        if (p.z <= 12) {
          p.z = 1200;
        }

        const fov = 340;
        const sx = cx + (p.x * fov) / p.z;
        const sy = cy + (p.y * fov) / p.z;
        const px = cx + (p.x * fov) / prevZ;
        const py = cy + (p.y * fov) / prevZ;

        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) return;

        const size = Math.max(0.8, (1 - p.z / 1200) * 3.1);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = `${p.color}${isDark ? "99" : "66"}`;
        ctx.lineWidth = size;
        ctx.stroke();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [isDark, variant]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Continuous Moving Perspective Floor Illusion */}
      <div
        className={`absolute inset-x-[-20%] bottom-[-8%] h-[42vh] cyber-floor-grid ${
          variant === "hero" ? "opacity-80" : "opacity-35"
        }`}
      />

      {/* Floating Refracted Glass Prisms */}
      <div
        className={`prism-refract animate-drift absolute top-[10%] right-[7%] h-44 w-44 rounded-3xl ${
          variant === "hero" ? "opacity-75" : "opacity-25"
        }`}
      />
      <div
        className={`prism-refract animate-drift absolute bottom-[14%] left-[4%] h-28 w-52 rounded-3xl ${
          variant === "hero" ? "opacity-65" : "opacity-20"
        }`}
        style={{ animationDelay: "2.8s" }}
      />

      {/* 60FPS Optical Illusion Infinite Tunnel + Moiré Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full ${
          variant === "hero" ? "opacity-100" : "opacity-65"
        }`}
      />

      {/* Cinema Noise Overlay */}
      <div className="absolute inset-0 cinema-noise" />
    </div>
  );
}
