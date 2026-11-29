"use client";

import React, { useMemo, useState } from "react";
import { InventoryBatch, StorageZone } from "@/types/pharminvin";
import {
  Box,
  Cpu,
  Footprints,
  Lightbulb,
  Radio,
  ShieldAlert,
  Thermometer,
} from "lucide-react";

interface Spatial3DVisualizerProps {
  batches: InventoryBatch[];
  zones: StorageZone[];
  highlightedDrawer?: string | null;
  onSelectDrawer?: (drawerCode: string) => void;
}

const RACK_LAYOUT = [
  { rack: "R1", zoneId: "zone-cryo-a", title: "CRYO-A [2°C–8°C]", drawers: ["R1-D1", "R1-D2", "R1-D3", "R1-D4"] },
  { rack: "R2", zoneId: "zone-vault-b", title: "VAULT-B [-20°C]", drawers: ["R2-D1", "R2-D2", "R2-D3", "R2-D4"] },
  { rack: "R3", zoneId: "zone-ambient-c", title: "AMBIENT-C · AISLE 1", drawers: ["R3-D1", "R3-D2", "R3-D3", "R3-D4"] },
  { rack: "R4", zoneId: "zone-ambient-c", title: "AMBIENT-C · AISLE 2", drawers: ["R4-D1", "R4-D2", "R4-D3", "R4-D4"] },
];

export default function Spatial3DVisualizer({
  batches,
  zones,
  highlightedDrawer,
  onSelectDrawer,
}: Spatial3DVisualizerProps) {
  const [selectedDrawer, setSelectedDrawer] = useState<string>(
    highlightedDrawer || "R1-D1"
  );
  const [tilt, setTilt] = useState({ rx: 14, ry: -12 });

  const activeDrawerCode = highlightedDrawer || selectedDrawer;

  const drawerMap = useMemo(() => {
    const map = new Map<string, InventoryBatch[]>();
    batches.forEach((b) => {
      if (b.status === "depleted" || b.status === "rescued") return;
      const list = map.get(b.drawerCode) || [];
      list.push(b);
      map.set(b.drawerCode, list);
    });
    return map;
  }, [batches]);

  const selectedBatches = drawerMap.get(activeDrawerCode) || [];
  const selectedRack = RACK_LAYOUT.find((r) =>
    r.drawers.includes(activeDrawerCode)
  );
  const selectedZone = zones.find((z) => z.id === selectedRack?.zoneId);

  const handleSelect = (code: string) => {
    setSelectedDrawer(code);
    onSelectDrawer?.(code);
  };

  return (
    <div className="glass-card holo-border overflow-hidden p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-cyan-300">
            <Cpu className="h-3.5 w-3.5" />
            3D Pick-to-Light Smart Rack &amp; Drawer Twin
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold tracking-normal text-cyan-300">
              <Radio className="h-2.5 w-2.5 animate-pulse" />
              OPTICAL LED SYNC
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Move cursor across the 3D cabinet &amp; click any drawer to ignite Pick-to-Light LED guidance
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-300">
          <Lightbulb className="h-3.5 w-3.5 animate-pulse" />
          LED Active: <span className="font-mono font-bold">{activeDrawerCode}</span>
        </div>
      </div>

      {/* Interactive 3D Tilted Physical Cabinet Matrix */}
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ rx: 10 - ny * 16, ry: -8 + nx * 20 });
        }}
        onMouseLeave={() => setTilt({ rx: 12, ry: -10 })}
        className="relative rounded-2xl border border-violet-500/25 bg-gradient-to-b from-[#060314] via-[#0C0726] to-[#050311] p-4 sm:p-6 overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent scanline-beam" />

        <div
          style={{
            transform: `perspective(1050px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: "transform 160ms ease-out",
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          {RACK_LAYOUT.map((rack) => {
            const z = zones.find((zone) => zone.id === rack.zoneId);
            const isZoneBreach = z?.status === "breach";

            return (
              <div
                key={rack.rack}
                className={`rounded-xl border p-2.5 backdrop-blur-md ${
                  isZoneBreach
                    ? "border-rose-500/60 bg-rose-950/35 shadow-[0_0_25px_-6px_rgba(244,63,94,0.6)]"
                    : "border-violet-400/25 bg-[#0E0A26]/85"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300 mb-2 px-1">
                  <span className="font-bold">{rack.title}</span>
                  <span className={isZoneBreach ? "text-rose-400 animate-pulse" : "text-emerald-300"}>
                    {z?.currentTemp}°C
                  </span>
                </div>

                <div className="space-y-2">
                  {rack.drawers.map((code) => {
                    const items = drawerMap.get(code) || [];
                    const isLit = activeDrawerCode === code;
                    const hasCritical = items.some((b) => {
                      const days = Math.ceil(
                        (new Date(b.expiryDate).getTime() - Date.now()) / 86400000
                      );
                      return days <= 30 || b.recallStatus === "recalled" || b.potencyPercent < 90;
                    });

                    return (
                      <button
                        key={code}
                        onClick={() => handleSelect(code)}
                        className={`w-full rounded-lg border px-2.5 py-2 text-left transition-all duration-200 ${
                          isLit
                            ? "border-cyan-300 bg-gradient-to-r from-violet-600/50 via-cyan-500/35 to-amber-400/25 shadow-[0_0_24px_-2px_rgba(0,240,255,0.75)] scale-[1.03]"
                            : hasCritical
                            ? "border-rose-500/50 bg-rose-500/15 hover:border-rose-400"
                            : items.length > 0
                            ? "border-white/10 bg-white/[0.04] hover:border-violet-400/50"
                            : "border-white/5 bg-white/[0.01] opacity-55 hover:opacity-80"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="font-bold text-white">{code}</span>
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isLit
                                ? "bg-cyan-300 shadow-[0_0_10px_#00F0FF] animate-ping"
                                : hasCritical
                                ? "bg-rose-500 animate-pulse"
                                : items.length > 0
                                ? "bg-emerald-400"
                                : "bg-slate-600"
                            }`}
                          />
                        </div>
                        <div className="mt-1 truncate text-[10px] text-slate-300">
                          {items[0] ? items[0].name : "Empty Reserve Bay"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Drawer Optical Readout Footer */}
        <div className="mt-5 rounded-xl border border-cyan-400/30 bg-[#050313]/90 p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 text-slate-950 font-mono font-bold text-xs">
                {activeDrawerCode}
              </div>
              <div>
                <div className="font-bold text-white">
                  {selectedBatches[0]
                    ? selectedBatches[0].name
                    : "Available Smart Drawer Bay"}
                </div>
                <div className="text-[11px] text-slate-400">
                  {selectedBatches[0]
                    ? `Batch ${selectedBatches[0].batchId} · Potency ${selectedBatches[0].potencyPercent}% · Twin: ${selectedBatches[0].moleculeTwin}`
                    : "Ready for incoming FEFO batch allocation"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              {selectedBatches[0] && (
                <>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-violet-500/20 px-2.5 py-1 text-violet-200 font-semibold">
                    <Footprints className="h-3.5 w-3.5 text-cyan-300" />
                    Walk Path: {selectedBatches[0].walkMeters}m
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1 text-cyan-200 font-semibold">
                    <Box className="h-3.5 w-3.5 text-amber-300" />
                    {selectedBatches[0].quantity} Units
                  </span>
                </>
              )}
              {selectedZone && (
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold ${
                    selectedZone.status === "breach"
                      ? "bg-rose-500/25 text-rose-200 animate-pulse"
                      : "bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {selectedZone.status === "breach" ? (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  ) : (
                    <Thermometer className="h-3.5 w-3.5" />
                  )}
                  {selectedZone.currentTemp}°C
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
