"use client";

import React, { useMemo, useState } from "react";
import {
  Box,
  Cpu,
  Flame,
  Lightbulb,
  MapPin,
  Radio,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { InventoryBatch, StorageZone } from "@/types/pharminvin";

interface StoreDrawer3DTwinProps {
  batches: InventoryBatch[];
  zones: StorageZone[];
  highlightedBatchId?: string | null;
  onSelectBatch?: (batch: InventoryBatch) => void;
}

function getDaysLeft(expiryDate: string): number {
  return Math.ceil((new Date(expiryDate).getTime() - Date.now()) / 86400000);
}

export default function StoreDrawer3DTwin({
  batches,
  zones,
  highlightedBatchId,
  onSelectBatch,
}: StoreDrawer3DTwinProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [rackFilter, setRackFilter] = useState<string>("All");
  const [activeId, setActiveId] = useState<string | null>(
    highlightedBatchId || batches[0]?.id || null
  );
  const [tilt, setTilt] = useState({ rx: 7, ry: -8 });

  const racks = [
    "All",
    "Rack A (Fast-Movers)",
    "Rack B (Cryo Vault)",
    "Rack C (Schedule H1)",
    "Rack D (High-Value)",
  ];

  const effectiveSelectedId = highlightedBatchId || activeId;

  const visibleBatches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return batches.filter((b) => {
      const matchRack = rackFilter === "All" || b.rackZone === rackFilter;
      const matchQuery =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.drawerCode.toLowerCase().includes(q) ||
        b.saltComposition.toLowerCase().includes(q) ||
        b.batchId.toLowerCase().includes(q);
      return matchRack && matchQuery;
    });
  }, [batches, rackFilter, searchTerm]);

  const selectedBatch =
    batches.find((b) => b.id === effectiveSelectedId) || visibleBatches[0] || null;

  const handleWallMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-ny * 12 + 5).toFixed(1)), ry: Number((nx * 14).toFixed(1)) });
  };

  return (
    <div className="glass-card holo-border p-5 overflow-hidden">
      {/* Header + Live Drawer Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-cyan-300">
            <Cpu className="h-3.5 w-3.5" />
            3D Spatial Pharmacy Rack &amp; Pick-to-Light Drawer Twin
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-400">
              <Radio className="h-2.5 w-2.5 animate-pulse" />
              LED SYNC
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click or search any medicine to physically slide open &amp; illuminate its exact 3D store drawer bin
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-cyan-400" />
            <input
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                const first = batches.find(
                  (b) =>
                    b.name.toLowerCase().includes(e.target.value.toLowerCase()) ||
                    b.drawerCode.toLowerCase().includes(e.target.value.toLowerCase())
                );
                if (first) setActiveId(first.id);
              }}
              placeholder="Locate medicine or R1-S1-D04..."
              className="rounded-xl border border-violet-300/60 dark:border-violet-400/25 bg-white/80 dark:bg-[#060214]/85 pl-8 pr-3 py-1.5 text-xs focus:border-cyan-400 focus:outline-none w-56"
            />
          </div>

          <select
            value={rackFilter}
            onChange={(e) => setRackFilter(e.target.value)}
            className="rounded-xl border border-violet-300/60 dark:border-violet-400/25 bg-white/80 dark:bg-[#060214]/85 px-3 py-1.5 text-xs font-semibold focus:outline-none"
          >
            {racks.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split: 3D Extruded Drawer Wall + Selected Drawer Telemetry Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* 3D Interactive Rack & Drawer Wall */}
        <div
          onMouseMove={handleWallMove}
          onMouseLeave={() => setTilt({ rx: 6, ry: -6 })}
          className="xl:col-span-8 drawer-3d-stage rounded-2xl border border-violet-500/25 bg-gradient-to-br from-[#060216] via-[#0B0524] to-[#040110] p-4 sm:p-5 overflow-hidden"
        >
          <div
            className="drawer-3d-wall grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            {visibleBatches.map((batch) => {
              const days = getDaysLeft(batch.expiryDate);
              const isSelected = selectedBatch?.id === batch.id;
              const zoneBreach =
                zones.find((z) => z.id === batch.shelfZoneId)?.status === "breach";

              let ledColor = "bg-emerald-400 shadow-[0_0_12px_#10B981]";
              let borderColor = "border-violet-500/25";
              let statusLabel = `${days}d`;

              if (batch.status === "recalled" || batch.status === "quarantined") {
                ledColor = "bg-rose-600 shadow-[0_0_14px_#E11D48] animate-ping";
                borderColor = "border-rose-500/70";
                statusLabel = batch.status.toUpperCase();
              } else if (zoneBreach || days <= 30) {
                ledColor = "bg-rose-500 shadow-[0_0_14px_#F43F5E] animate-pulse";
                borderColor = "border-rose-500/60";
                statusLabel = days <= 0 ? "EXPIRED" : `${days}d CRIT`;
              } else if (days <= 60) {
                ledColor = "bg-amber-400 shadow-[0_0_12px_#F59E0B]";
                borderColor = "border-amber-400/50";
                statusLabel = `${days}d WARN`;
              } else if (days <= 90) {
                ledColor = "bg-cyan-400 shadow-[0_0_12px_#00F0FF]";
                borderColor = "border-cyan-400/45";
              }

              return (
                <button
                  key={batch.id}
                  type="button"
                  onClick={() => {
                    setActiveId(batch.id);
                    onSelectBatch?.(batch);
                  }}
                  className={`drawer-bin-3d text-left relative rounded-xl border p-3 bg-gradient-to-b from-[#160D38]/90 to-[#09041B]/95 ${
                    isSelected
                      ? "drawer-bin-open border-cyan-400 ring-2 ring-cyan-400/60 shadow-[0_18px_36px_-8px_rgba(0,240,255,0.45)]"
                      : `${borderColor} hover:border-violet-400/70`
                  }`}
                >
                  {/* Top Physical Drawer Handle + Pick-to-Light LED */}
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] font-bold text-cyan-300 tracking-wider">
                      {batch.drawerCode}
                    </span>
                    <span className={`h-2.5 w-2.5 rounded-full ${ledColor}`} />
                  </div>

                  {/* Drawer Front Label */}
                  <div className="mt-2 text-xs font-bold text-white truncate">
                    {batch.name}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {batch.sealedStrips} strips
                    {batch.looseTablets > 0 ? ` + ${batch.looseTablets} loose` : ""}
                  </div>

                  {/* Metallic 3D Drawer Pull Groove */}
                  <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-violet-200">
                      {batch.scheduleClass}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-slate-300">
                      {statusLabel}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="absolute -top-2 -right-2 rounded-full bg-cyan-400 text-slate-950 p-1 shadow-glow-cyan">
                      <Lightbulb className="h-3 w-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected 3D Drawer Deep Telemetry Inspector */}
        {selectedBatch && (
          <div className="xl:col-span-4 rounded-2xl border border-violet-400/25 bg-slate-950/80 p-4 flex flex-col justify-between text-white">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/15 border border-cyan-400/40 px-2.5 py-1 text-[10px] font-mono font-bold text-cyan-300">
                  <MapPin className="h-3 w-3" />
                  BIN {selectedBatch.drawerCode} LIT
                </span>
                <span className="text-[10px] font-semibold text-violet-300">
                  {selectedBatch.rackZone}
                </span>
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {selectedBatch.name}
                </h3>
                <p className="text-xs text-cyan-300/90 mt-0.5">
                  Salt: {selectedBatch.saltComposition}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
                  <div className="text-[10px] text-slate-400">Physical Stock</div>
                  <div className="font-display text-base font-bold text-white mt-0.5">
                    {selectedBatch.sealedStrips} Strips
                  </div>
                  <div className="text-[10px] text-emerald-300">
                    + {selectedBatch.looseTablets} loose tabs
                  </div>
                </div>

                <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
                  <div className="text-[10px] text-slate-400">CDSCO &amp; GS1</div>
                  <div className="font-bold text-sm text-violet-300 mt-0.5">
                    {selectedBatch.scheduleClass}
                  </div>
                  <div className="text-[10px] flex items-center gap-1 mt-0.5">
                    {selectedBatch.gs1Verified ? (
                      <span className="text-emerald-400 inline-flex items-center gap-0.5">
                        <ShieldCheck className="h-3 w-3" /> GS1 Authentic
                      </span>
                    ) : (
                      <span className="text-rose-400 inline-flex items-center gap-0.5">
                        <ShieldAlert className="h-3 w-3" /> Unverified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {selectedBatch.bioequivalentAlt && (
                <div className="rounded-xl border border-fuchsia-500/35 bg-fuchsia-500/10 p-3 text-xs">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-300">
                    <Sparkles className="h-3 w-3" />
                    AI Salt-Substitution Margin Uplift
                  </div>
                  <div className="mt-1 font-semibold text-white">
                    {selectedBatch.bioequivalentAlt}
                  </div>
                  <div className="text-[11px] text-emerald-300 mt-0.5">
                    +{selectedBatch.altMarginUplift}% extra store margin on identical salt
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Box className="h-3.5 w-3.5 text-violet-400" />
                {selectedBatch.shelfZoneLabel}
              </span>
              <span className="font-mono text-cyan-300 font-bold">
                ₹{selectedBatch.unitPrice}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Legend */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Optimal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400" /> 90d Watch
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> 60d Warning
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" /> Critical / Breach / Recall
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-violet-500 dark:text-violet-300 font-semibold">
          <Flame className="h-3.5 w-3.5" /> Move mouse over rack wall for 3D parallax
        </span>
      </div>
    </div>
  );
}
