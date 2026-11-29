"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  Box,
  Lightbulb,
  Search,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import { InventoryBatch } from "@/types/pharminvin";

interface SpatialShelf3DProps {
  batches: InventoryBatch[];
  onDispense: (id: string, amount: number) => Promise<void>;
  onQuarantine: (id: string) => Promise<void>;
}

const RACK_BAYS: InventoryBatch["rackBay"][] = [
  "Rack Alpha (Fast)",
  "Rack Beta (Ambient)",
  "Cryo-Bay Gamma",
];

function getDaysLeft(expiryDate: string): number {
  return Math.ceil((new Date(expiryDate).getTime() - Date.now()) / 86400000);
}

export default function SpatialShelf3D({
  batches,
  onDispense,
  onQuarantine,
}: SpatialShelf3DProps) {
  const [search, setSearch] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    batches[0]?.id || ""
  );
  const [ledFlashingId, setLedFlashingId] = useState<string | null>(null);

  const selectedBatch =
    batches.find((b) => b.id === selectedBatchId) || batches[0];

  const matchingBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return batches;
    return batches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.genericName.toLowerCase().includes(q) ||
        b.drawerCode.toLowerCase().includes(q) ||
        b.saltGroup.toLowerCase().includes(q)
    );
  }, [batches, search]);

  // AI Bio-Equivalent Salt Substitutes (Higher Margin / Safer Expiry)
  const bioSubstitutes = useMemo(() => {
    if (!selectedBatch) return [];
    return batches.filter(
      (b) =>
        b.id !== selectedBatch.id &&
        b.saltGroup === selectedBatch.saltGroup &&
        b.status === "active" &&
        b.cdscoStatus === "verified"
    );
  }, [batches, selectedBatch]);

  const triggerPickToLight = (batch: InventoryBatch) => {
    setSelectedBatchId(batch.id);
    setLedFlashingId(batch.id);
    setTimeout(() => {
      setLedFlashingId((curr) => (curr === batch.id ? null : curr));
    }, 5000);
  };

  return (
    <div className="space-y-6">
      {/* Top 3D Pick-to-Light Control Strip */}
      <div className="glass-card holo-border p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-fuchsia-300">
              <Lightbulb className="h-3.5 w-3.5" />
              3D Spatial Smart-Shelf &amp; IoT Pick-to-Light Engine
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
              Visual 3D Drawer Navigation + AI Bio-Equivalent Margin Switcher
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Search any molecule or click any 3D drawer bay to flash its physical IoT shelf LED and compare higher-margin salt equivalents.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-fuchsia-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                const first = batches.find(
                  (b) =>
                    b.name.toLowerCase().includes(e.target.value.toLowerCase()) ||
                    b.drawerCode.toLowerCase().includes(e.target.value.toLowerCase())
                );
                if (first) setSelectedBatchId(first.id);
              }}
              placeholder="Locate medicine, salt, or drawer (e.g. A1-D01)..."
              className="w-full rounded-xl border border-violet-300/60 dark:border-white/15 bg-white/85 dark:bg-[#070414]/90 pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white focus:border-fuchsia-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Split: 3D Perspective Smart-Rack Matrix + Live Drawer Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT: Interactive 3D Physical Pharmacy Rack Bays */}
        <div className="xl:col-span-8 space-y-5">
          {RACK_BAYS.map((bay) => {
            const bayBatches = matchingBatches.filter((b) => b.rackBay === bay);
            if (bayBatches.length === 0) return null;

            return (
              <div
                key={bay}
                className="glass-card p-5 overflow-hidden"
                style={{ perspective: "1200px" }}
              >
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2">
                    <Box className="h-4 w-4 text-cyan-400" />
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {bay}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {bayBatches.length} Smart IoT Bin(s)
                  </span>
                </div>

                {/* 3D Tilted Physical Drawer Grid */}
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
                  style={{
                    transform: "rotateX(8deg)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  {bayBatches.map((batch) => {
                    const days = getDaysLeft(batch.expiryDate);
                    const isSelected = selectedBatch?.id === batch.id;
                    const isFlashing = ledFlashingId === batch.id;
                    const isRecall = batch.cdscoStatus === "recall_alert";
                    const isLocked =
                      batch.status === "quarantined" || days <= 0 || isRecall;

                    const ledColor = isLocked
                      ? "bg-rose-500 shadow-[0_0_18px_3px_rgba(244,63,94,0.9)]"
                      : isFlashing
                      ? "bg-cyan-300 shadow-[0_0_24px_5px_rgba(34,211,238,1)] animate-ping"
                      : days <= 30
                      ? "bg-amber-400 shadow-[0_0_12px_2px_rgba(245,158,11,0.8)]"
                      : "bg-emerald-400 shadow-[0_0_12px_2px_rgba(16,185,129,0.75)]";

                    return (
                      <button
                        key={batch.id}
                        type="button"
                        onClick={() => triggerPickToLight(batch)}
                        className={`relative text-left rounded-2xl border p-3.5 transition-all duration-300 ${
                          isSelected
                            ? "border-fuchsia-400 bg-gradient-to-br from-violet-950/95 via-[#180A36]/95 to-fuchsia-950/85 -translate-y-1.5 shadow-[0_20px_35px_-12px_rgba(236,72,153,0.6)]"
                            : isLocked
                            ? "border-rose-500/45 bg-rose-950/35 hover:border-rose-400"
                            : "border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#0D0824]/85 hover:-translate-y-1 hover:border-violet-400/60"
                        }`}
                      >
                        {/* 3D Physical Drawer Handle + IoT Pick-to-Light LED Strip */}
                        <div className="flex items-center justify-between mb-2.5">
                          <span className="rounded-md bg-violet-500/20 border border-violet-400/35 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-700 dark:text-cyan-300">
                            {batch.drawerCode}
                          </span>
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${ledColor}`}
                            title="Smart Shelf Pick-to-Light LED"
                          />
                        </div>

                        <div
                          className={`text-xs font-bold truncate ${
                            isSelected
                              ? "text-white"
                              : "text-slate-900 dark:text-white"
                          }`}
                        >
                          {batch.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">
                          {batch.manufacturer}
                        </div>

                        <div className="mt-3 flex items-center justify-between text-[11px]">
                          <span
                            className={`font-bold ${
                              isSelected
                                ? "text-cyan-300"
                                : "text-violet-600 dark:text-violet-300"
                            }`}
                          >
                            {batch.quantity} units
                          </span>
                          <span className="font-mono text-[10px] text-emerald-500">
                            +{batch.marginPercent}% Mgn
                          </span>
                        </div>

                        {/* Simulated Drawer Lip Depth Shadow */}
                        <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isLocked
                                ? "bg-rose-500"
                                : "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round(
                                  (batch.quantity /
                                    Math.max(1, batch.reorderPoint * 2)) *
                                    100
                                )
                              )}%`,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT: Live 3D Drawer Telemetry & AI Bio-Equivalent Profit Optimizer */}
        {selectedBatch && (
          <div className="xl:col-span-4 space-y-5">
            <div className="glass-card holo-border p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/40 px-2.5 py-1 font-mono text-xs font-bold text-fuchsia-600 dark:text-fuchsia-200">
                  BIN {selectedBatch.drawerCode}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cyan-500">
                  <Zap className="h-3.5 w-3.5 animate-pulse" />
                  {ledFlashingId === selectedBatch.id
                    ? "LED BEACON FLASHING"
                    : "LED STANDBY"}
                </span>
              </div>

              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                {selectedBatch.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
                {selectedBatch.genericName}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-3">
                  <div className="text-[10px] uppercase text-slate-400">
                    Physical Location
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedBatch.rackBay}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-3">
                  <div className="text-[10px] uppercase text-slate-400">
                    Profit Margin
                  </div>
                  <div className="font-bold text-emerald-500 mt-0.5">
                    {selectedBatch.marginPercent}% (₹{selectedBatch.unitPrice})
                  </div>
                </div>
                <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-3">
                  <div className="text-[10px] uppercase text-slate-400">
                    GS1 Provenance
                  </div>
                  <div className="font-mono text-[11px] text-cyan-500 truncate mt-0.5">
                    {selectedBatch.gs1Hash}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-3">
                  <div className="text-[10px] uppercase text-slate-400">
                    Expiry Window
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {getDaysLeft(selectedBatch.expiryDate) <= 0
                      ? "EXPIRED"
                      : `${getDaysLeft(selectedBatch.expiryDate)} days`}
                  </div>
                </div>
              </div>

              {selectedBatch.cdscoStatus === "recall_alert" && (
                <div className="mt-4 rounded-xl border border-rose-500/50 bg-rose-500/15 p-3 text-xs text-rose-600 dark:text-rose-200 flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                  <span>
                    <strong>CDSCO Recall Alert:</strong> Drawer lock active.
                    Quarantine this batch immediately before counter dispense.
                  </span>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => triggerPickToLight(selectedBatch)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 px-3 py-2.5 text-xs font-bold text-white shadow-[0_0_24px_-4px_rgba(236,72,153,0.6)] hover:brightness-110 transition"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  Flash Shelf LED
                </button>

                {selectedBatch.cdscoStatus === "verified" &&
                selectedBatch.status === "active" &&
                getDaysLeft(selectedBatch.expiryDate) > 0 ? (
                  <button
                    onClick={() => onDispense(selectedBatch.id, 5)}
                    className="rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-3.5 py-2.5 text-xs font-bold text-cyan-700 dark:text-cyan-200 hover:bg-cyan-500/25"
                  >
                    Dispense -5
                  </button>
                ) : (
                  <button
                    onClick={() => onQuarantine(selectedBatch.id)}
                    className="rounded-xl bg-rose-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-rose-500"
                  >
                    Lock Quarantine
                  </button>
                )}
              </div>
            </div>

            {/* AI Bio-Equivalent Salt Profit Optimizer */}
            <div className="glass-card p-5 border-violet-500/30">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-fuchsia-300">
                <ArrowRightLeft className="h-3.5 w-3.5" />
                AI Bio-Equivalent Profit Switcher
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Exact molecule match in stock (Salt Group:{" "}
                <span className="font-mono text-cyan-500">
                  {selectedBatch.saltGroup}
                </span>
                )
              </p>

              {bioSubstitutes.length > 0 ? (
                <div className="mt-3 space-y-2.5">
                  {bioSubstitutes.map((alt) => {
                    const marginGain =
                      alt.marginPercent - selectedBatch.marginPercent;
                    return (
                      <div
                        key={alt.id}
                        className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {alt.name}
                          </span>
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                            {marginGain >= 0
                              ? `+${marginGain}% Higher Margin`
                              : `${alt.marginPercent}% Margin`}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300">
                          <span>
                            Drawer{" "}
                            <strong className="font-mono text-cyan-500">
                              {alt.drawerCode}
                            </strong>{" "}
                            · {alt.quantity} units
                          </span>
                          <button
                            onClick={() => triggerPickToLight(alt)}
                            className="font-semibold text-fuchsia-500 hover:underline"
                          >
                            Light Up Drawer →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-slate-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 p-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-violet-400 shrink-0" />
                  Select <strong>Augmentin 625</strong> or{" "}
                  <strong>Rosuvas 20mg</strong> to see live bio-equivalent
                  margin switches.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
