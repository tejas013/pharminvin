"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Coins,
  MapPin,
  Percent,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { InventoryBatch } from "@/types/pharminvin";
import SpatialCard from "./SpatialCard";

interface ExpiryRescueHubProps {
  batches: InventoryBatch[];
  recoveredCapital: number;
  onRescueBatch: (batchId: string, recoveredAmount: number, partnerName: string) => Promise<void>;
}

const PARTNER_NETWORK = [
  { name: "MGM Hospital Clinical Pharmacy", distance: "1.8 km", demandBoost: "94% Match", rate: 0.86 },
  { name: "Fortis Specialty Dispensary", distance: "3.2 km", demandBoost: "91% Match", rate: 0.84 },
  { name: "Navi Mumbai Central MedHub", distance: "2.4 km", demandBoost: "88% Match", rate: 0.81 },
  { name: "Reliance HealthCorp Supply Desk", distance: "4.1 km", demandBoost: "89% Match", rate: 0.83 },
];

function daysLeft(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}

export default function ExpiryRescueHub({
  batches,
  recoveredCapital,
  onRescueBatch,
}: ExpiryRescueHubProps) {
  const [markdownPct, setMarkdownPct] = useState(18);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const atRiskBatches = useMemo(() => {
    return batches
      .filter((b) => {
        const d = daysLeft(b.expiryDate);
        return b.status === "active" && b.quantity > 0 && d > 0 && d <= 90;
      })
      .sort((a, b) => daysLeft(a.expiryDate) - daysLeft(b.expiryDate));
  }, [batches]);

  const rescuedBatches = useMemo(
    () => batches.filter((b) => b.status === "rescued"),
    [batches]
  );

  const totalCapitalAtRisk = atRiskBatches.reduce(
    (sum, b) => sum + b.quantity * b.unitPrice,
    0
  );
  const projectedRecovery = Math.round(
    totalCapitalAtRisk * (1 - markdownPct / 100)
  );

  const handleLiquidate = async (
    batch: InventoryBatch,
    partner: (typeof PARTNER_NETWORK)[number]
  ) => {
    setProcessingId(batch.id);
    const recovery = Math.round(batch.quantity * batch.unitPrice * partner.rate);
    await onRescueBatch(batch.id, recovery, partner.name);
    setProcessingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Unique Value Proposition Banner */}
      <div className="glass-card mat-carbon p-6 overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              EXCLUSIVE PHARMINVIN ENGINE · ZERO-WASTE EXPIRY ARBITRAGE
            </div>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white">
              B2B Inter-Pharmacy Swap &amp; Near-Expiry Capital Rescue
            </h2>
            <p className="text-xs text-slate-300/85 mt-1 max-w-2xl">
              Instead of writing off expiring inventory as 100% dead loss,
              Pharminvin matches your 15–90 day batches to nearby high-velocity
              hospital pharmacies in real time.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-right">
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-rose-300">
                Capital At Risk (≤90d)
              </div>
              <div className="font-display text-xl font-bold text-white">
                ₹{totalCapitalAtRisk.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300">
                Capital Rescued Live
              </div>
              <div className="font-display text-xl font-bold text-emerald-300">
                ₹{recoveredCapital.toLocaleString("en-IN")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Smart Markdown Simulator */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SpatialCard className="p-5 lg:col-span-2" glowColor="rgba(245, 158, 11, 0.28)">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
              <Percent className="h-4 w-4 text-amber-400" />
              Dynamic B2B Liquidation Discount Slider
            </div>
            <span className="font-mono text-sm font-bold text-amber-400">
              -{markdownPct}% Wholesale Offer
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={35}
            value={markdownPct}
            onChange={(e) => setMarkdownPct(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-300">
            <span>
              Projected Instant Recovery:{" "}
              <strong className="text-emerald-400">
                ₹{projectedRecovery.toLocaleString("en-IN")}
              </strong>
            </span>
            <span>
              Estimated Clearance Speed:{" "}
              <strong className="text-cyan-300">
                {markdownPct >= 22 ? "< 4 Hours" : markdownPct >= 15 ? "6–12 Hours" : "24 Hours"}
              </strong>
            </span>
          </div>
        </SpatialCard>

        <SpatialCard className="p-5" glowColor="rgba(16, 185, 129, 0.28)">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-500 dark:text-emerald-300">
            <TrendingUp className="h-4 w-4" />
            Verified Zero-Waste Impact
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
            {rescuedBatches.length} Batch(es)
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Liquidated to regional clinical partners before expiry write-off.
          </p>
        </SpatialCard>
      </div>

      {/* Live B2B Match Queue */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {atRiskBatches.map((batch, idx) => {
          const d = daysLeft(batch.expiryDate);
          const partner = PARTNER_NETWORK[idx % PARTNER_NETWORK.length];
          const batchValue = batch.quantity * batch.unitPrice;
          const recoveryOffer = Math.round(batchValue * partner.rate);

          return (
            <SpatialCard
              key={batch.id}
              glowColor="rgba(139, 92, 246, 0.28)"
              className="p-5 border-violet-400/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-cyan-500 dark:text-cyan-300">
                      {batch.batchId}
                    </span>
                    <span className="rounded-md bg-violet-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-600 dark:text-violet-200">
                      Drawer {batch.drawerCode}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                    {batch.name}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {batch.quantity} units · Potency {batch.potencyPercent}% · MRP Value ₹
                    {batchValue.toLocaleString("en-IN")}
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    d <= 30
                      ? "bg-rose-500/20 text-rose-500 dark:text-rose-300 animate-pulse"
                      : "bg-amber-500/20 text-amber-600 dark:text-amber-300"
                  }`}
                >
                  {d}d left
                </span>
              </div>

              {/* Matched Regional Hospital Partner */}
              <div className="mt-4 rounded-xl border border-cyan-400/25 bg-slate-100/80 dark:bg-[#050313]/80 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <Building2 className="h-3.5 w-3.5 text-cyan-400" />
                    {partner.name}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-500 dark:text-emerald-300">
                    {partner.demandBoost}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-violet-400" />
                    {partner.distance} away
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-500 dark:text-amber-300">
                    <Coins className="h-3.5 w-3.5" />
                    Instant Payout: ₹{recoveryOffer.toLocaleString("en-IN")} (
                    {Math.round(partner.rate * 100)}%)
                  </span>
                </div>
              </div>

              <button
                disabled={processingId === batch.id}
                onClick={() => handleLiquidate(batch, partner)}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-cyan-400 to-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 transition disabled:opacity-50"
              >
                {processingId === batch.id
                  ? "Dispatching B2B Transfer..."
                  : `1-Click B2B Rescue & Recover ₹${recoveryOffer.toLocaleString("en-IN")}`}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </SpatialCard>
          );
        })}

        {atRiskBatches.length === 0 && (
          <div className="glass-card p-8 text-center lg:col-span-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
            <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              Zero Expiring Capital At Risk!
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Every near-expiry batch has been rescued or cleared through FEFO automation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
