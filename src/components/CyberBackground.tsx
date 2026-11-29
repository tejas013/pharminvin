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
    let time = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.tx = (e.clientX / w - 0.5) * 90;
      mouseRef.current.ty = (e.clientY / h - 0.5) * 65;
    };
    window.addEventListener("mousemove", onMouseMove);

    const colors = ["#8B5CF6", "#EC4899", "#22D3EE", "#F59E0B"];
    const starCount = variant === "hero" ? 85 : 48;
    const stars: StarParticle[] = Array.from({ length: starCount }, (_, i) => ({
      x: (((i * 271) % 2000) - 1000) * 0.9,
      y: (((i * 439) % 2000) - 1000) * 0.65,
      z: ((i * 83) % 1000) + 60,
      color: colors[i % colors.length],
    }));

    const render = () => {
      time += 0.012;
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.045;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.045;

      ctx.clearRect(0, 0, w, h);

      // Mouse-reactive 3D vanishing point
      const vx = w * 0.5 + mouseRef.current.x * 1.1;
      const vy = h * (variant === "hero" ? 0.48 : 0.44) + mouseRef.current.y * 0.9;
      const maxDim = Math.max(w, h);
      const intensity = variant === "hero" ? 1 : 0.58;

      // 1. CONTINUOUS 3D INFINITE HEXAGONAL WARP TUNNEL (Optical Depth Illusion)
      const ringCount = 16;
      const speed = 0.24;

      for (let i = 0; i < ringCount; i++) {
        // Depth loops seamlessly from 0 (far center) to 1 (closest to viewer)
        const rawDepth = ((i / ringCount) + time * speed) % 1;
        const eased = Math.pow(rawDepth, 2.35);
        const radius = eased * maxDim * 0.82;
        if (radius < 6) continue;

        // Subtle counter-twist creates hypnotic 3D spiral illusion
        const twist = rawDepth * 1.15 + Math.sin(time * 0.55) * 0.35;
        const sides = 8;

        ctx.beginPath();
        for (let s = 0; s <= sides; s++) {
          const angle = (s / sides) * Math.PI * 2 + twist;
          const px = vx + Math.cos(angle) * radius * 1.18;
          const py = vy + Math.sin(angle) * radius * 0.78;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        const alpha =
          Math.sin(rawDepth * Math.PI) * (isDark ? 0.34 : 0.18) * intensity;
        const hueMix = i % 3;
        const strokeColor =
          hueMix === 0
            ? `rgba(139, 92, 246, ${alpha.toFixed(3)})`
            : hueMix === 1
            ? `rgba(236, 72, 153, ${alpha.toFixed(3)})`
            : `rgba(34, 211, 238, ${alpha.toFixed(3)})`;

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 0.8 + eased * 1.6;
        ctx.stroke();
      }

      // 2. PERSPECTIVE TUNNEL CONVERGENCE RIBS (Infinite Architectural Corridor)
      const ribCount = 8;
      for (let r = 0; r < ribCount; r++) {
        const angle = (r / ribCount) * Math.PI * 2 + Math.sin(time * 0.55) * 0.35;
        const endX = vx + Math.cos(angle) * maxDim * 0.9;
        const endY = vy + Math.sin(angle) * maxDim * 0.65;
        const grad = ctx.createLinearGradient(vx, vy, endX, endY);
        grad.addColorStop(0, "rgba(139, 92, 246, 0)");
        grad.addColorStop(
          0.4,
          `rgba(139, 92, 246, ${(isDark ? 0.14 : 0.08) * intensity})`
        );
        grad.addColorStop(
          1,
          `rgba(34, 211, 238, ${(isDark ? 0.2 : 0.1) * intensity})`
        );
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(endX, endY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 3. KINETIC 3D MOIRÉ INTERFERENCE WAVE RIBBONS (Bottom Spatial Terrain)
      const waveLines = variant === "hero" ? 6 : 4;
      for (let l = 0; l < waveLines; l++) {
        ctx.beginPath();
        const baseY = h * (0.72 + l * 0.048);
        for (let x = -20; x <= w + 20; x += 18) {
          const yOffset =
            Math.sin(x * 0.0045 + time * 1.6 + l * 0.65) * (20 + l * 4) +
            Math.cos(x * 0.009 - time * 1.1 + l * 0.9) * 10;
          const y = baseY + yOffset;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const waveAlpha = (isDark ? 0.22 : 0.12) * intensity;
        const waveGrad = ctx.createLinearGradient(0, 0, w, 0);
        waveGrad.addColorStop(0, "rgba(139, 92, 246, 0)");
        waveGrad.addColorStop(0.28, `rgba(139, 92, 246, ${waveAlpha})`);
        waveGrad.addColorStop(0.55, `rgba(236, 72, 153, ${waveAlpha})`);
        waveGrad.addColorStop(0.8, `rgba(34, 211, 238, ${waveAlpha})`);
        waveGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.strokeStyle = waveGrad;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // 4. HYPER-SPEED 3D STARFIELD PHOTON STREAKS
      const fov = 320;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const prevZ = s.z;
        s.z -= variant === "hero" ? 5.2 : 3.2;
        if (s.z <= 12) {
          s.z = 1000;
          continue;
        }

        const k = fov / s.z;
        const pk = fov / prevZ;
        const sx = vx + s.x * k;
        const sy = vy + s.y * k;
        const px = vx + s.x * pk;
        const py = vy + s.y * pk;

        if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

        const alpha = Math.min(1, (1 - s.z / 1000) * 0.9) * intensity;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = isDark ? alpha * 0.8 : alpha * 0.45;
        ctx.lineWidth = Math.max(0.8, (1 - s.z / 1000) * 2.4);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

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
      {/* Floating 3D Refractive Glass Prism Shards */}
      <div
        className={`prism-refract absolute top-[10%] right-[7%] h-44 w-44 rounded-3xl ${
          variant === "hero" ? "opacity-75" : "opacity-30"
        }`}
      />
      <div
        className={`prism-refract absolute bottom-[14%] left-[5%] h-32 w-52 rounded-3xl ${
          variant === "hero" ? "opacity-65" : "opacity-25"
        }`}
        style={{ animationDelay: "3.5s" }}
      />

      {/* Continuous 3D Optical-Illusion Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Readability Radial Vignette + Film Grain */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? "bg-[radial-gradient(circle_at_center,transparent_25%,rgba(4,2,12,0.72)_100%)]"
            : "bg-[radial-gradient(circle_at_center,transparent_35%,rgba(245,243,255,0.65)_100%)]"
        }`}
      />
      <div className="absolute inset-0 cinema-noise" />
    </div>
  );
}
