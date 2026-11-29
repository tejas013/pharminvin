"use client";

import React, { useState } from "react";
import { Layers, Radio, ShieldCheck, Sparkles } from "lucide-react";
import { InventoryBatch, RestockOrder, StorageZone } from "@/types/pharminvin";

interface IsometricPipelineProps {
  batches: InventoryBatch[];
  zones: StorageZone[];
  orders: RestockOrder[];
  recoveredCapital: number;
  onNavigate: (tab: string) => void;
}

type MaterialFinish = "obsidian" | "titanium" | "carbon" | "chrome";

export default function IsometricPipeline({
  batches,
  zones,
  orders,
  recoveredCapital,
  onNavigate,
}: IsometricPipelineProps) {
  const [material, setMaterial] = useState<MaterialFinish>("titanium");
  const [activeNode, setActiveNode] = useState<string>("potency");

  const cryoZone = zones[0];
  const isBreach = zones.some((z) => z.status === "breach");
  const activeBatches = batches.filter((b) => b.status === "active");
  const avgPotency =
    activeBatches.length > 0
      ? (
          activeBatches.reduce((s, b) => s + b.potencyPercent, 0) /
          activeBatches.length
        ).toFixed(1)
      : "99.5";

  const materialClasses: Record<MaterialFinish, string> = {
    obsidian: "glass-card",
    titanium: "glass-card mat-titanium",
    carbon: "glass-card mat-carbon",
    chrome: "glass-card mat-chrome",
  };

  const pipelineNodes = [
    {
      id: "iot",
      title: "IoT Cryo-Vaults",
      metric: `${cryoZone?.currentTemp ?? 4.3}°C`,
      sub: "Live thermal kinetic feed",
      target: "storage",
      x: 56,
      y: 126,
      color: isBreach ? "#F43F5E" : "#00F0FF",
    },
    {
      id: "potency",
      title: "MKT Potency AI",
      metric: `${avgPotency}% Avg`,
      sub: "Real-time shelf stability & GS1 lock",
      target: "inventory",
      x: 196,
      y: 74,
      color: "#A855F7",
    },
    {
      id: "rescue",
      title: "B2B Expiry Rescue",
      metric: `₹${recoveredCapital.toLocaleString("en-IN")}`,
      sub: "Inter-pharmacy near-expiry liquidation",
      target: "rescue",
      x: 336,
      y: 126,
      color: "#F59E0B",
    },
    {
      id: "supply",
      title: "Procurement AI",
      metric: `${orders.length} Active POs`,
      sub: "Outbreak-aware auto restocking",
      target: "suppliers",
      x: 196,
      y: 184,
      color: "#10B981",
    },
  ];

  const selectedDetail =
    pipelineNodes.find((n) => n.id === activeNode) || pipelineNodes[0];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="glass-card p-5 xl:col-span-7 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-cyan-300">
              <Layers className="h-3.5 w-3.5" />
              3D Isometric Pharmacy Intelligence Pipeline
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Zero-waste data loop connecting Cryo-Sensors, MKT Potency, B2B Rescue &amp; Auto-Procurement
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/15 px-2.5 py-1 text-[10px] font-mono font-semibold text-violet-700 dark:text-cyan-300">
            <Radio className="h-3 w-3 animate-pulse text-cyan-400" />
            QUANTUM SYNC: 11ms
          </span>
        </div>

        <div className="relative rounded-xl border border-violet-500/20 bg-gradient-to-b from-[#060314] via-[#0B0622] to-[#04020D] p-3 overflow-hidden">
          <svg
            viewBox="0 0 490 265"
            className="w-full h-[235px] sm:h-[250px]"
            role="img"
            aria-label="Pharminvin Isometric Pipeline"
          >
            <defs>
              <linearGradient id="isoTopV" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E1542" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#0C0720" stopOpacity="0.96" />
              </linearGradient>
              <filter id="neonGlowV">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <polygon
              points="245,24 468,132 245,242 22,132"
              fill="rgba(139, 92, 246, 0.06)"
              stroke="rgba(139, 92, 246, 0.3)"
              strokeWidth="1.2"
            />

            <g fill="none" strokeWidth="2" filter="url(#neonGlowV)">
              <path id="pV1" d="M 106 142 L 245 92" stroke="#00F0FF" strokeOpacity="0.65" />
              <path id="pV2" d="M 245 92 L 384 142" stroke="#A855F7" strokeOpacity="0.7" />
              <path id="pV3" d="M 384 142 L 245 200" stroke="#F59E0B" strokeOpacity="0.65" />
              <path id="pV4" d="M 245 200 L 106 142" stroke="#10B981" strokeOpacity="0.6" />
            </g>

            {[
              { path: "#pV1", color: "#00F0FF", dur: "2.2s" },
              { path: "#pV2", color: "#C084FC", dur: "2.5s" },
              { path: "#pV3", color: "#FBBF24", dur: "2.4s" },
              { path: "#pV4", color: "#34D399", dur: "2.8s" },
            ].map((pkt, idx) => (
              <circle key={idx} r="3.4" fill={pkt.color} filter="url(#neonGlowV)">
                <animateMotion dur={pkt.dur} repeatCount="indefinite">
                  <mpath href={pkt.path} />
                </animateMotion>
              </circle>
            ))}

            {pipelineNodes.map((node) => {
              const selected = activeNode === node.id;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setActiveNode(node.id)}
                  className="cursor-pointer"
                >
                  <ellipse
                    cx="48"
                    cy="42"
                    rx="42"
                    ry="18"
                    fill={node.color}
                    fillOpacity={selected ? "0.28" : "0.1"}
                  />
                  <polygon
                    points="4,18 48,38 48,54 4,34"
                    fill="#09051C"
                    stroke={node.color}
                    strokeOpacity={selected ? "1" : "0.45"}
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="92,18 48,38 48,54 92,34"
                    fill="#140C32"
                    stroke={node.color}
                    strokeOpacity={selected ? "1" : "0.45"}
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="48,-2 92,18 48,38 4,18"
                    fill="url(#isoTopV)"
                    stroke={node.color}
                    strokeWidth={selected ? "1.9" : "1.1"}
                  />
                  <circle cx="48" cy="16" r="5.5" fill={node.color} filter="url(#neonGlowV)" />
                  <text
                    x="48"
                    y="-10"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {node.title}
                  </text>
                  <text
                    x="48"
                    y="67"
                    textAnchor="middle"
                    fill={node.color}
                    fontSize="9"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {node.metric}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050312]/90 px-3.5 py-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: selectedDetail.color }}
              />
              <span className="font-bold text-white">{selectedDetail.title}:</span>
              <span className="text-slate-300">{selectedDetail.sub}</span>
            </div>
            <button
              onClick={() => onNavigate(selectedDetail.target)}
              className="font-semibold text-cyan-300 hover:text-amber-300 transition"
            >
              Open Module →
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT: 3D Cryo-Pod Hardware Twin + Material Swatch Studio */}
      <div className={`${materialClasses[material]} p-5 xl:col-span-5 flex flex-col justify-between`}>
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                3D Cryo-Pod Edge Hardware
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live Mean Kinetic Temperature Sensor · Studio Finish Selector
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-cyan-400" />
          </div>

          <div className="relative my-4 flex items-center justify-center py-4">
            <div
              className={`absolute h-36 w-36 rounded-full blur-3xl ${
                isBreach ? "bg-rose-500/40" : "bg-violet-500/35"
              }`}
            />

            <div
              className="relative w-full max-w-[290px] rounded-[26px] border border-violet-300/30 bg-gradient-to-br from-[#1B1240]/95 via-[#09051A]/95 to-[#110B2E]/95 p-4 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.4)] animate-float"
              style={{
                transform: "perspective(900px) rotateY(-10deg) rotateX(6deg)",
              }}
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-cyan-300">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isBreach ? "bg-rose-500 animate-ping" : "bg-cyan-400"
                    }`}
                  />
                  PHV-MKT-NODE
                </span>
                <span>GS1 · BLE 5.3</span>
              </div>

              <div className="mt-3 rounded-2xl border border-violet-400/30 bg-[#04020D]/90 p-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      {cryoZone?.name || "Cryo-Fridge A"}
                    </div>
                    <div
                      className={`font-display text-3xl font-bold mt-0.5 ${
                        isBreach ? "text-rose-400 animate-pulse" : "text-white"
                      }`}
                    >
                      {cryoZone?.currentTemp ?? 4.3}°C
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400">Potency Index</div>
                    <div className="font-mono text-sm font-bold text-amber-300">
                      {avgPotency}% MKT
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-end gap-1 h-7">
                  {[35, 52, 46, 65, 58, 78, 69, 86, 62, 74, 68, 84].map((v, i) => (
                    <div
                      key={i}
                      style={{ height: `${v}%` }}
                      className={`flex-1 rounded-full ${
                        isBreach
                          ? "bg-gradient-to-t from-rose-600 to-amber-400"
                          : "bg-gradient-to-t from-violet-500 via-cyan-400 to-amber-300"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>RH {cryoZone?.humidity ?? 44}%</span>
                <span className="text-emerald-400">CHAMBER SEALED</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200/60 dark:border-white/10">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            <span>Chassis Surface Material</span>
            <span className="text-cyan-300 capitalize">{material}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { id: "obsidian", label: "Obsidian", swatch: "from-violet-950 to-slate-900" },
                { id: "titanium", label: "Titanium", swatch: "from-violet-300 via-slate-500 to-slate-800" },
                { id: "carbon", label: "Carbon", swatch: "from-indigo-950 via-slate-900 to-cyan-950" },
                { id: "chrome", label: "Chrome", swatch: "from-cyan-200 via-violet-300 to-amber-200" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                onClick={() => setMaterial(s.id)}
                className={`rounded-xl border p-1.5 text-center transition ${
                  material === s.id
                    ? "border-cyan-400 bg-violet-500/20"
                    : "border-slate-300/60 dark:border-white/10 hover:border-white/30"
                }`}
              >
                <div className={`h-4 w-full rounded-md bg-gradient-to-br ${s.swatch} border border-white/20`} />
                <div className="mt-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200">
                  {s.label}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
