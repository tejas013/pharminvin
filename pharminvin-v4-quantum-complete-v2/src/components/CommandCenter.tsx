"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRightLeft,
  ArrowUpRight,
  BadgeIndianRupee,
  Box,
  Radar,
  ShieldAlert,
  Sparkles,
  Thermometer,
  Zap,
} from "lucide-react";
import {
  ExpirySwapOffer,
  InventoryBatch,
  RestockOrder,
  StorageZone,
} from "@/types/pharminvin";
import { EPIDEMIC_SIGNALS } from "@/lib/seedData";
import SpatialCard from "./SpatialCard";
import StoreDrawer3DTwin from "./StoreDrawer3DTwin";

interface CommandCenterProps {
  batches: InventoryBatch[];
  zones: StorageZone[];
  orders: RestockOrder[];
  swaps: ExpirySwapOffer[];
  highlightedBatchId: string | null;
  onNavigate: (tab: string) => void;
}

export default function CommandCenter({
  batches,
  zones,
  swaps,
  highlightedBatchId,
  onNavigate,
}: CommandCenterProps) {
  const activeBatches = batches.filter((b) => b.status === "active");
  const totalStrips = activeBatches.reduce((sum, b) => sum + b.sealedStrips, 0);
  const totalLoose = activeBatches.reduce((sum, b) => sum + b.looseTablets, 0);
  const totalValue = activeBatches.reduce(
    (sum, b) => sum + b.sealedStrips * b.unitPrice,
    0
  );
  const swapRecoverable = swaps.reduce((sum, s) => sum + s.recoveryValue, 0);
  const marginPotential = activeBatches.reduce(
    (sum, b) =>
      sum +
      (b.altMarginUplift
        ? Math.round((b.sealedStrips * b.unitPrice * b.altMarginUplift) / 100)
        : 0),
    0
  );
  const breachedZones = zones.filter((z) => z.status === "breach");

  const kpis = [
    {
      label: "3D Bin Stock Ledger",
      value: `${totalStrips.toLocaleString("en-IN")}`,
      sub: `+ ${totalLoose} loose cut tabs · ₹${(totalValue / 100000).toFixed(2)}L value`,
      icon: Box,
      accent: "from-violet-500 to-cyan-400",
      glow: "rgba(0, 240, 255, 0.28)",
      bars: [45, 62, 70, 82, 88, 96],
      target: "inventory",
    },
    {
      label: "B2B Expiry-Rescue Value",
      value: `₹${(swapRecoverable / 1000).toFixed(1)}K`,
      sub: `${swaps.length} nearby hospital matches ready`,
      icon: ArrowRightLeft,
      accent: "from-fuchsia-500 to-violet-500",
      glow: "rgba(236, 72, 153, 0.3)",
      bars: [30, 52, 65, 78, 84, 92],
      target: "swap",
    },
    {
      label: "Salt-Margin Uplift AI",
      value: `+₹${(marginPotential / 1000).toFixed(1)}K`,
      sub: "Bioequivalent generic profit arbitrage",
      icon: BadgeIndianRupee,
      accent: "from-emerald-400 to-cyan-400",
      glow: "rgba(16, 185, 129, 0.28)",
      bars: [48, 60, 68, 75, 86, 94],
      target: "inventory",
    },
    {
      label: "IoT Cold-Chain Vaults",
      value:
        breachedZones.length > 0
          ? `${breachedZones.length} BREACH`
          : "100% OPTIMAL",
      sub: `${zones.length} vaults synced to 3D drawer LEDs`,
      icon: breachedZones.length > 0 ? ShieldAlert : Thermometer,
      accent:
        breachedZones.length > 0
          ? "from-rose-500 to-red-600"
          : "from-cyan-400 to-indigo-500",
      glow:
        breachedZones.length > 0
          ? "rgba(244, 63, 94, 0.38)"
          : "rgba(139, 92, 246, 0.28)",
      bars: [90, 92, 91, 95, 93, breachedZones.length > 0 ? 30 : 99],
      target: "storage",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Quantum Hero Strip */}
      <div className="glass-card mat-quantum-carbon p-5 sm:p-6 overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/15 px-3 py-1 text-[11px] font-bold text-cyan-200">
              <Sparkles className="h-3 w-3" />
              PHARMINVIN QUANTUM OS v4.0 · PURE PHARMACY STORE ENGINE
            </div>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white">
              3D Pick-to-Light Store Twin, Zero-Expiry Swaps &amp; Margin Arbitrage
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Purpose-built to outperform retail delivery apps and legacy billing ERPs on real pharmacy profitability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onNavigate("swap")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/15 px-3.5 py-2 text-xs font-bold text-fuchsia-200 hover:bg-fuchsia-500/25 transition"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Rescue Expiring Stock
            </button>
            <button
              onClick={() => onNavigate("suppliers")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 via-cyan-400 to-fuchsia-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-glow-cyan hover:brightness-110 transition"
            >
              <Zap className="h-3.5 w-3.5" />
              1-Click Smart Restock
            </button>
          </div>
        </div>
      </div>

      {/* 3D Spotlight KPI Bento Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <SpatialCard
                onClick={() => onNavigate(kpi.target)}
                glowColor={kpi.glow}
                className="p-5 h-full group"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${kpi.accent} text-slate-950 shadow-md`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-cyan-400 transition" />
                </div>

                <div className="mt-4 flex items-end justify-between gap-2">
                  <div>
                    <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                      {kpi.value}
                    </div>
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                      {kpi.label}
                    </div>
                  </div>
                  <div className="flex items-end gap-1 h-8">
                    {kpi.bars.map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}%` }}
                        className={`w-1.5 rounded-full bg-gradient-to-t ${kpi.accent} opacity-80`}
                      />
                    ))}
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2.5 pt-2 border-t border-slate-200/60 dark:border-white/10">
                  {kpi.sub}
                </div>
              </SpatialCard>
            </motion.div>
          );
        })}
      </div>

      <div className="fiber-divider" />

      {/* Centerpiece: Interactive 3D Physical Store Rack & Pick-to-Light Drawer Twin */}
      <StoreDrawer3DTwin
        batches={batches}
        zones={zones}
        highlightedBatchId={highlightedBatchId}
      />

      <div className="fiber-divider" />

      {/* Live Epidemic Demand Radar Preview Strip */}
      <div className="glass-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-fuchsia-500 dark:text-fuchsia-300">
            <Radar className="h-4 w-4 animate-spin" />
            Live City Epidemic &amp; AQI Surge Radar (Auto-Adjusting Store ROP)
          </div>
          <button
            onClick={() => onNavigate("analytics")}
            className="text-xs font-bold text-cyan-500 hover:underline"
          >
            Open Demand AI →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {EPIDEMIC_SIGNALS.map((sig) => (
            <div
              key={sig.id}
              className="rounded-xl border border-violet-400/20 bg-slate-100/70 dark:bg-white/5 p-3.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">
                  {sig.affectedCategory}
                </span>
                <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold text-fuchsia-500 dark:text-fuchsia-300">
                  {sig.demandMultiplier}x
                </span>
              </div>
              <div className="text-[11px] text-cyan-600 dark:text-cyan-300 font-semibold mt-1">
                {sig.trigger}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {sig.recommendedAction}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
