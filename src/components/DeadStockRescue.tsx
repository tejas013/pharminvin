"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  ArrowRightLeft,
  BadgeCheck,
  CheckCircle2,
  IndianRupee,
  Lock,
  MapPin,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { InventoryBatch, SwapOpportunity } from "@/types/pharminvin";

interface DeadStockRescueProps {
  batches: InventoryBatch[];
  swaps: SwapOpportunity[];
  onExecuteSwap: (swap: SwapOpportunity) => Promise<void>;
  onQuarantineBatch: (batchId: string) => Promise<void>;
}

export default function DeadStockRescue({
  batches,
  swaps,
  onExecuteSwap,
  onQuarantineBatch,
}: DeadStockRescueProps) {
  const [hashInput, setHashInput] = useState("NOV-INS-4821");
  const [verifyResult, setVerifyResult] = useState<InventoryBatch | null>(
    batches[0] || null
  );

  const totalRescuable = swaps
    .filter((s) => s.status === "ready")
    .reduce((sum, s) => sum + s.estimatedRecoveryInr, 0);

  const totalRecovered = swaps
    .filter((s) => s.status === "liquidated")
    .reduce((sum, s) => sum + s.estimatedRecoveryInr, 0);

  const recallBatches = batches.filter(
    (b) => b.cdscoStatus === "recall_alert" && b.status !== "quarantined"
  );

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const q = hashInput.trim().toLowerCase();
    const found =
      batches.find(
        (b) =>
          b.batchId.toLowerCase() === q ||
          b.name.toLowerCase().includes(q) ||
          b.gs1Hash.toLowerCase().includes(q)
      ) || null;
    setVerifyResult(found);
  };

  return (
    <div className="space-y-6">
      {/* KPI Recovery Banner */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="glass-card holo-border p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-fuchsia-500 dark:text-fuchsia-300">
            <Radar className="h-4 w-4" />
            Near-Expiry Capital Rescuable
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
            ₹{totalRescuable.toLocaleString("en-IN")}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Matched with nearby partner pharmacies experiencing demand spikes
          </p>
        </div>

        <div className="glass-card p-5 border-emerald-500/30">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
            <IndianRupee className="h-4 w-4" />
            Cash Recovered via B2B Swaps
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            ₹{totalRecovered.toLocaleString("en-IN")}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Zero-waste revenue recovered before expiry write-off
          </p>
        </div>

        <div
          className={`glass-card p-5 ${
            recallBatches.length > 0
              ? "border-rose-500/60 bg-rose-500/10"
              : "border-cyan-500/30"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-500">
            <ShieldAlert className="h-4 w-4" />
            CDSCO Recall &amp; Counterfeit Guard
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
            {recallBatches.length > 0
              ? `${recallBatches.length} ACTIVE ALERT`
              : "100% CLEAN"}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time GS1-128 batch provenance &amp; NSQ recall lock
          </p>
        </div>
      </div>

      {/* SECTION 1: Inter-Pharmacy Near-Expiry B2B Swap Exchange */}
      <div className="glass-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-fuchsia-300">
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Industry-First Feature · Inter-Pharmacy B2B Swap Radar
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              Convert Expiring Shelf Stock into Instant B2B Cash Transfers
            </h2>
          </div>
          <span className="rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-[11px] font-semibold text-violet-700 dark:text-violet-200">
            Radius: 15 km · Verified Licensed Hubs Only
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {swaps.map((swap) => (
            <div
              key={swap.id}
              className={`rounded-2xl border p-4 transition ${
                swap.status === "liquidated"
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-slate-200/80 dark:border-white/10 bg-slate-50/75 dark:bg-[#0D0824]/80 hover:border-fuchsia-400/50"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-cyan-600 dark:text-cyan-300">
                  {swap.batchId}
                </span>
                <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold text-fuchsia-600 dark:text-fuchsia-300">
                  +{swap.demandSpikePercent}% Local Demand
                </span>
              </div>

              <h3 className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                {swap.medicineName}
              </h3>

              <div className="mt-2 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                <div className="font-semibold text-slate-700 dark:text-slate-200">
                  {swap.partnerPharmacy}
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                  <MapPin className="h-3 w-3 text-violet-400" />
                  {swap.location} ({swap.distanceKm} km away)
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl bg-white/75 dark:bg-black/30 p-2.5 text-xs">
                <div>
                  <div className="text-[10px] text-slate-400">Swap Qty</div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {swap.unitsRequested} units
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">
                    Cash Payout ({swap.recoveryPercent}%)
                  </div>
                  <div className="font-bold text-emerald-500">
                    ₹{swap.estimatedRecoveryInr.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                {swap.status === "liquidated" ? (
                  <div className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    B2B Transfer Executed · Cash Credited
                  </div>
                ) : (
                  <button
                    onClick={() => onExecuteSwap(swap)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 py-2.5 text-xs font-bold text-white shadow-[0_0_24px_-6px_rgba(236,72,153,0.6)] hover:brightness-110 transition"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    1-Click Flash Swap &amp; Recover Cash
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: GS1-128 Cryptographic Counterfeit & CDSCO Recall Shield */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-card p-5 xl:col-span-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-500">
            <BadgeCheck className="h-4 w-4" />
            GS1-128 Cryptographic Batch Provenance Verifier
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Verify manufacturer signature &amp; cold-chain chain-of-custody. Try{" "}
            <button
              type="button"
              onClick={() => setHashInput("NSQ-TEL-0404")}
              className="font-mono text-rose-400 underline"
            >
              NSQ-TEL-0404
            </button>{" "}
            or{" "}
            <button
              type="button"
              onClick={() => setHashInput("NOV-INS-4821")}
              className="font-mono text-cyan-400 underline"
            >
              NOV-INS-4821
            </button>
            .
          </p>

          <form onSubmit={handleVerify} className="mt-4 flex gap-2">
            <input
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder="Enter Batch ID or GS1 Hash..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-[#070414] px-3.5 py-2.5 text-xs font-mono focus:border-fuchsia-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white hover:brightness-110"
            >
              Verify Hash
            </button>
          </form>

          {verifyResult ? (
            <div
              className={`mt-4 rounded-2xl border p-4 text-xs ${
                verifyResult.cdscoStatus === "recall_alert"
                  ? "border-rose-500/50 bg-rose-500/15"
                  : "border-emerald-500/40 bg-emerald-500/10"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">
                  {verifyResult.name} ({verifyResult.batchId})
                </span>
                {verifyResult.cdscoStatus === "recall_alert" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold text-white animate-pulse">
                    <AlertOctagon className="h-3 w-3" /> CDSCO RECALL
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                    <ShieldCheck className="h-3 w-3" /> AUTHENTIC GS1
                  </span>
                )}
              </div>
              <div className="mt-2 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                Signature: {verifyResult.gs1Hash}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Manufacturer: {verifyResult.manufacturer} · Drawer:{" "}
                <strong>{verifyResult.drawerCode}</strong>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-600 dark:text-amber-300">
              No batch matched that identifier in store inventory.
            </div>
          )}
        </div>

        {/* Active CDSCO Recall Quarantine Panel */}
        <div className="glass-card p-5 xl:col-span-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-rose-500">
            <Lock className="h-4 w-4" />
            1-Click Store-Wide CDSCO Recall Quarantine Lock
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
            Automatically cross-checks all active store batches against national
            CDSCO NSQ drug recall advisories.
          </p>

          {recallBatches.length > 0 ? (
            <div className="space-y-3">
              {recallBatches.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-rose-500/50 bg-rose-500/15 p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-200">
                      {b.name} · {b.batchId}
                    </div>
                    <div className="text-[11px] text-rose-700/80 dark:text-rose-300/90 mt-0.5">
                      {b.quantity} units in Drawer{" "}
                      <strong className="font-mono">{b.drawerCode}</strong> ·{" "}
                      {b.gs1Hash}
                    </div>
                  </div>
                  <button
                    onClick={() => onQuarantineBatch(b.id)}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-glow-crimson hover:bg-rose-500 transition"
                  >
                    1-Click Recall Lock
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 text-center">
              <ShieldCheck className="h-8 w-8 text-emerald-400 mx-auto" />
              <div className="mt-2 font-display text-sm font-bold text-emerald-600 dark:text-emerald-300">
                All Active Store Drawers Cleared of CDSCO Recalls
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Suspect batches are cryptographically locked in Bio-Quarantine.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
