"use client";

import React, { useEffect, useRef } from "react";

interface QuantumIllusionBackgroundProps {
  isDark: boolean;
  intensity?: "hero" | "workspace";
}

export default function QuantumIllusionBackground({
  isDark,
  intensity = "workspace",
}: QuantumIllusionBackgroundProps) {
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
      mouseRef.current.tx = (e.clientX / w - 0.5) * 65;
      mouseRef.current.ty = (e.clientY / h - 0.5) * 45;
    };
    window.addEventListener("mousemove", onMouseMove);

    // 3D Floating Wireframe Octahedra / Polyhedra
    const shapes = Array.from({ length: intensity === "hero" ? 6 : 4 }, (_, i) => ({
      bx: ((i * 293) % 85 + 8) / 100,
      by: ((i * 197) % 72 + 12) / 100,
      size: 26 + (i % 3) * 14,
      speed: 0.35 + (i % 4) * 0.14,
      phase: i * 1.3,
      color: i % 3 === 0 ? "#00F0FF" : i % 3 === 1 ? "#A855F7" : "#EC4899",
    }));

    // 3D Hyperspace Star Particles streaming from vanishing point
    const stars = Array.from({ length: intensity === "hero" ? 75 : 42 }, (_, i) => ({
      angle: ((i * 137.5) * Math.PI) / 180,
      dist: (i % 25) / 25,
      speed: 0.0022 + (i % 5) * 0.0005,
      color: i % 3 === 0 ? "#00F0FF" : i % 3 === 1 ? "#A855F7" : "#F472B6",
    }));

    const drawOctahedron = (
      cx: number,
      cy: number,
      size: number,
      rx: number,
      ry: number,
      color: string,
      alpha: number
    ) => {
      const verts = [
        [0, -1, 0],
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
        [0, 0, -1],
        [0, 1, 0],
      ];
      const edges = [
        [0, 1], [0, 2], [0, 3], [0, 4],
        [5, 1], [5, 2], [5, 3], [5, 4],
        [1, 2], [2, 3], [3, 4], [4, 1],
      ];

      const cosY = Math.cos(ry), sinY = Math.sin(ry);
      const cosX = Math.cos(rx), sinX = Math.sin(rx);

      const proj = verts.map(([x, y, z]) => {
        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = z1 * cosX + y * sinX;
        const s = 260 / (260 + z2 * size + 80);
        return [cx + x1 * size * s, cy + y2 * size * s];
      });

      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      edges.forEach(([a, b]) => {
        ctx.moveTo(proj[a][0], proj[a][1]);
        ctx.lineTo(proj[b][0], proj[b][1]);
      });
      ctx.stroke();
      ctx.restore();
    };

    const render = () => {
      time += 0.012;
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.045;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.045;

      ctx.clearRect(0, 0, w, h);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const vpx = w * 0.5 + mx * 0.85;
      const vpy = h * 0.48 + my * 0.7;

      const baseOpacity = isDark
        ? intensity === "hero"
          ? 1
          : 0.55
        : intensity === "hero"
        ? 0.45
        : 0.22;

      // 1. CONTINUOUS 3D HYPERSPACE OPTICAL-ILLUSION TUNNEL RINGS
      // Rotating hexagonal & octagonal warp frames zooming infinitely toward viewer
      const ringCount = intensity === "hero" ? 14 : 9;
      const maxDim = Math.max(w, h) * 0.78;
      for (let i = 0; i < ringCount; i++) {
        const zProgress = (i / ringCount + time * 0.14) % 1; // 0 (far) -> 1 (near)
        const ease = Math.pow(zProgress, 2.35);
        const radius = 18 + ease * maxDim;
        const twist = time * 0.32 + zProgress * 1.45;
        const sides = 6;
        const alpha = Math.sin(zProgress * Math.PI) * 0.32 * baseOpacity;

        ctx.save();
        ctx.translate(vpx + Math.sin(time * 0.7 + i) * 14 * (1 - zProgress), vpy + Math.cos(time * 0.5 + i) * 10 * (1 - zProgress));
        ctx.rotate(twist);
        ctx.beginPath();
        for (let s = 0; s <= sides; s++) {
          const ang = (s / sides) * Math.PI * 2;
          const rx = Math.cos(ang) * radius;
          const ry = Math.sin(ang) * radius * 0.72;
          if (s === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }

        const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
        grad.addColorStop(0, `rgba(139, 92, 246, ${alpha})`);
        grad.addColorStop(0.5, `rgba(0, 240, 255, ${alpha * 1.15})`);
        grad.addColorStop(1, `rgba(236, 72, 153, ${alpha})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.8 + ease * 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // 2. FLOWING 3D MÖBIUS / LISSAJOUS OPTICAL ILLUSION RIBBONS
      const ribbonCount = intensity === "hero" ? 5 : 3;
      for (let r = 0; r < ribbonCount; r++) {
        ctx.beginPath();
        const phase = r * 0.55;
        const centerY = h * (0.24 + r * 0.14) + my * (0.2 + r * 0.08);
        for (let x = -20; x <= w + 20; x += 20) {
          const norm = x / w;
          const wave =
            Math.sin(norm * Math.PI * 3.4 + time * (1.1 + r * 0.15) + phase) * 48 +
            Math.cos(norm * Math.PI * 6.2 - time * 0.85 + r) * 16;
          const y = centerY + wave;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const ribGrad = ctx.createLinearGradient(0, 0, w, 0);
        ribGrad.addColorStop(0, "rgba(139, 92, 246, 0)");
        ribGrad.addColorStop(0.25, `rgba(139, 92, 246, ${0.26 * baseOpacity})`);
        ribGrad.addColorStop(0.5, `rgba(0, 240, 255, ${0.3 * baseOpacity})`);
        ribGrad.addColorStop(0.75, `rgba(236, 72, 153, ${0.24 * baseOpacity})`);
        ribGrad.addColorStop(1, "rgba(0, 240, 255, 0)");
        ctx.strokeStyle = ribGrad;
        ctx.lineWidth = r === 1 ? 1.8 : 1.05;
        ctx.stroke();
      }

      // 3. HYPERSPACE QUANTUM PARTICLES STREAMING OUTWARD
      stars.forEach((st) => {
        st.dist += st.speed;
        if (st.dist > 1) st.dist = 0.02;
        const ease = Math.pow(st.dist, 2.2);
        const px = vpx + Math.cos(st.angle + time * 0.08) * ease * maxDim;
        const py = vpy + Math.sin(st.angle + time * 0.08) * ease * maxDim * 0.72;
        const rad = 0.8 + ease * 2.6;

        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fillStyle = st.color;
        ctx.globalAlpha = Math.sin(st.dist * Math.PI) * 0.75 * baseOpacity;
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // 4. FLOATING 3D WIREFRAME POLYHEDRA
      shapes.forEach((sh) => {
        const cx = sh.bx * w + mx * 0.65;
        const cy = sh.by * h + Math.sin(time * sh.speed + sh.phase) * 18 + my * 0.5;
        drawOctahedron(
          cx,
          cy,
          sh.size,
          time * sh.speed + sh.phase,
          time * sh.speed * 1.3,
          sh.color,
          0.32 * baseOpacity
        );
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [isDark, intensity]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Continuously Advancing 3D Perspective Floor Grid Illusion */}
      <div
        className={`absolute inset-x-[-25%] bottom-[-10%] h-[42vh] quantum-floor-illusion ${
          intensity === "hero" ? "opacity-70" : "opacity-35"
        }`}
      />

      {/* Real-Time 60FPS Optical-Illusion Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Cinema Micro-Grain */}
      <div className="absolute inset-0 cinema-noise" />
    </div>
  );
}
