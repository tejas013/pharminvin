"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Coins,
  Flame,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Zap,
} from "lucide-react";
import { InventoryBatch, RestockOrder, StorageZone } from "@/types/pharminvin";
import { OUTBREAK_RADAR_ALERTS } from "@/lib/seedData";
import Spatial3DVisualizer from "./Spatial3DVisualizer";
import SpatialCard from "./SpatialCard";
import IsometricPipeline from "./IsometricPipeline";

interface CommandCenterProps {
  batches: InventoryBatch[];
  zones: StorageZone[];
  orders: RestockOrder[];
  recoveredCapital: number;
  highlightedDrawer: string | null;
  onSelectDrawer: (drawerCode: string) => void;
  onNavigate: (tab: string) => void;
}

function getDaysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}

export default function CommandCenter({
  batches,
  zones,
  orders,
  recoveredCapital,
  highlightedDrawer,
  onSelectDrawer,
  onNavigate,
}: CommandCenterProps) {
  const activeBatches = batches.filter((b) => b.status === "active");
  const avgPotency =
    activeBatches.length > 0
      ? (
          activeBatches.reduce((sum, b) => sum + b.potencyPercent, 0) /
          activeBatches.length
        ).toFixed(1)
      : "99.5";

  const capitalAtRisk = activeBatches
    .filter((b) => getDaysUntil(b.expiryDate) <= 90)
    .reduce((sum, b) => sum + b.quantity * b.unitPrice, 0);

  const recalledCount = batches.filter((b) => b.recallStatus === "recalled").length;
  const breachedZones = zones.filter((z) => z.status === "breach");

  const kpis = [
    {
      label: "Molecular Potency (MKT)",
      value: `${avgPotency}%`,
      sub: "Live thermal stability across all drawers",
      icon: Activity,
      accent: "from-violet-500 to-cyan-400",
      glow: "rgba(139, 92, 246, 0.32)",
      bars: [88, 92, 95, 97, 96, 99],
      target: "inventory",
    },
    {
      label: "B2B Expiry Rescue Pool",
      value: `₹${(capitalAtRisk / 1000).toFixed(1)}K`,
      sub: `₹${recoveredCapital.toLocaleString("en-IN")} already rescued`,
      icon: Coins,
      accent: "from-amber-400 to-orange-500",
      glow: "rgba(245, 158, 11, 0.3)",
      bars: [42, 60, 74, 68, 86, 94],
      target: "rescue",
    },
    {
      label: "GS1 / CDSCO Integrity",
      value: recalledCount > 0 ? `${recalledCount} LOCKED` : "100% VERIFIED",
      sub: "Cryptographic anti-counterfeit shield",
      icon: ShieldCheck,
      accent: recalledCount > 0 ? "from-rose-500 to-pink-600" : "from-cyan-400 to-emerald-400",
      glow: recalledCount > 0 ? "rgba(244, 63, 94, 0.35)" : "rgba(0, 240, 255, 0.3)",
      bars: [92, 95, 94, 98, 99, recalledCount > 0 ? 40 : 100],
      target: "inventory",
    },
    {
      label: "Cold-Chain Telemetry",
      value: breachedZones.length > 0 ? `${breachedZones.length} BREACH` : "100% OPTIMAL",
      sub: `${zones.length} IoT cryo chambers synced`,
      icon: breachedZones.length > 0 ? ShieldAlert : Thermometer,
      accent: breachedZones.length > 0 ? "from-rose-500 to-red-600" : "from-indigo-400 to-cyan-400",
      glow: breachedZones.length > 0 ? "rgba(244, 63, 94, 0.35)" : "rgba(139, 92, 246, 0.3)",
      bars: [88, 92, 90, 94, 91, breachedZones.length > 0 ? 30 : 98],
      target: "storage",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner */}
      <div className="glass-card mat-carbon p-5 sm:p-6 overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-violet-500/25 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-violet-500/20 px-3 py-1 text-[11px] font-semibold text-cyan-200">
              <Sparkles className="h-3 w-3 text-amber-300" />
              QUANTUM ZERO-LOSS PHARMACY ENGINE
            </div>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white">
              3D Pick-to-Light Drawers · MKT Potency · B2B Expiry Arbitrage
            </h2>
            <p className="text-xs text-slate-300/85 mt-0.5">
              Monitoring {activeBatches.length} active batches across 16 smart
              LED drawers with live outbreak demand intelligence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onNavigate("rescue")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 transition"
            >
              <Coins className="h-3.5 w-3.5" />
              Rescue Expiring Capital
            </button>
            <button
              onClick={() => onNavigate("suppliers")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 via-cyan-400 to-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 transition"
            >
              <Zap className="h-3.5 w-3.5" />
              1-Click Smart Restock
            </button>
          </div>
        </div>
      </div>

      {/* 3D Spotlight KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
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
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-cyan-300" />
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
                    {kpi.bars.map((height, bIdx) => (
                      <span
                        key={bIdx}
                        style={{ height: `${Math.max(18, height)}%` }}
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

      {/* 3D Pick-to-Light Smart Rack & Drawer Twin */}
      <Spatial3DVisualizer
        batches={batches}
        zones={zones}
        highlightedDrawer={highlightedDrawer}
        onSelectDrawer={onSelectDrawer}
      />

      <div className="fiber-divider" />

      {/* Hyper-Local Outbreak & Environmental Surge Radar */}
      <div className="glass-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-amber-500 dark:text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              Hyper-Local Disease &amp; AQI Surge Radar (Navi Mumbai MMR)
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pre-positions your pharmacy inventory 7–14 days before local outbreaks hit competitors
            </p>
          </div>
          <button
            onClick={() => onNavigate("analytics")}
            className="text-xs font-semibold text-violet-600 dark:text-cyan-300 hover:underline"
          >
            Full Demand Forecast →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {OUTBREAK_RADAR_ALERTS.map((alert) => (
            <div
              key={alert.region}
              className="rounded-xl border border-violet-400/25 bg-slate-50/75 dark:bg-[#060314]/80 p-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">
                  {alert.region}
                </span>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                  {alert.predictedSurge}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                {alert.signal}
              </p>
              <div className="mt-3 pt-2 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Stock Up:</span>
                <span className="font-semibold text-cyan-600 dark:text-cyan-300">
                  {alert.recommendedSku}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="fiber-divider" />

      {/* 3D Isometric System Architecture + Cryo-Pod Hardware */}
      <IsometricPipeline
        batches={batches}
        zones={zones}
        orders={orders}
        recoveredCapital={recoveredCapital}
        onNavigate={onNavigate}
      />
    </div>
  );
}
