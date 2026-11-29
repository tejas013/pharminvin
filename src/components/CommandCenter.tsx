"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRightLeft,
  ArrowUpRight,
  Box,
  IndianRupee,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Thermometer,
  Truck,
} from "lucide-react";
import {
  InventoryBatch,
  RestockOrder,
  StorageZone,
  SwapOpportunity,
} from "@/types/pharminvin";
import Spatial3DVisualizer from "./Spatial3DVisualizer";
import SpatialCard from "./SpatialCard";
import IsometricPipeline from "./IsometricPipeline";

interface CommandCenterProps {
  batches: InventoryBatch[];
  zones: StorageZone[];
  orders: RestockOrder[];
  swaps: SwapOpportunity[];
  onNavigate: (tab: string) => void;
}

function getDaysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}

export default function CommandCenter({
  batches,
  zones,
  orders,
  swaps,
  onNavigate,
}: CommandCenterProps) {
  const activeBatches = batches.filter((b) => b.status === "active");
  const totalUnits = activeBatches.reduce((sum, b) => sum + b.quantity, 0);
  const totalValuation = activeBatches.reduce(
    (sum, b) => sum + b.quantity * b.unitPrice,
    0
  );
  const rescuableCash = swaps
    .filter((s) => s.status === "ready")
    .reduce((sum, s) => sum + s.estimatedRecoveryInr, 0);
  const recallAlerts = activeBatches.filter(
    (b) => b.cdscoStatus === "recall_alert"
  ).length;
  const breachedZones = zones.filter((z) => z.status === "breach");

  const kpis = [
    {
      label: "Active 3D Bin Inventory",
      value: totalUnits.toLocaleString("en-IN"),
      sub: `Asset Value: ₹${(totalValuation / 100000).toFixed(2)}L across ${activeBatches.length} bins`,
      icon: Box,
      accent: "from-violet-500 to-fuchsia-500",
      glow: "rgba(139, 92, 246, 0.34)",
      bars: [42, 58, 65, 74, 88, 95],
      target: "shelf3d",
    },
    {
      label: "B2B Expiry Cash Rescue",
      value: `₹${(rescuableCash / 1000).toFixed(1)}k`,
      sub: `${swaps.filter((s) => s.status === "ready").length} partner pharmacies matched`,
      icon: IndianRupee,
      accent: "from-fuchsia-500 to-amber-400",
      glow: "rgba(236, 72, 153, 0.34)",
      bars: [65, 72, 80, 88, 92, 98],
      target: "rescue",
    },
    {
      label: "CDSCO Recall Shield",
      value: recallAlerts > 0 ? `${recallAlerts} LOCK REQ.` : "100% VERIFIED",
      sub: "GS1-128 cryptographic batch check",
      icon: ShieldAlert,
      accent:
        recallAlerts > 0
          ? "from-rose-500 to-amber-500"
          : "from-emerald-400 to-cyan-400",
      glow:
        recallAlerts > 0
          ? "rgba(244, 63, 94, 0.38)"
          : "rgba(16, 185, 129, 0.3)",
      bars: [90, 92, 94, 96, 85, recallAlerts > 0 ? 40 : 100],
      target: "rescue",
    },
    {
      label: "Cold-Chain IoT Vaults",
      value:
        breachedZones.length > 0
          ? `${breachedZones.length} BREACH`
          : "100% OPTIMAL",
      sub: `${zones.length} cryo-chambers reporting @ 11ms`,
      icon: Thermometer,
      accent:
        breachedZones.length > 0
          ? "from-rose-600 to-red-500"
          : "from-cyan-400 to-violet-500",
      glow:
        breachedZones.length > 0
          ? "rgba(244, 63, 94, 0.38)"
          : "rgba(34, 211, 238, 0.32)",
      bars: [88, 92, 90, 94, 91, breachedZones.length > 0 ? 35 : 98],
      target: "storage",
    },
  ];

  const upcomingExpiries = [...activeBatches]
    .sort(
      (a, b) =>
        new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
    )
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Executive Quantum Hero Strip */}
      <div className="glass-card mat-carbon p-5 sm:p-6 overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded
