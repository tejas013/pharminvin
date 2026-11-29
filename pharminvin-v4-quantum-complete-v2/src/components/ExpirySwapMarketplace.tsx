"use client";

import React from "react";
import {
  ArrowRightLeft,
  BadgeIndianRupee,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { ExpirySwapOffer } from "@/types/pharminvin";
import SpatialCard from "./SpatialCard";

interface ExpirySwapMarketplaceProps {
  swaps: ExpirySwapOffer[];
  onAdvanceSwap: (swapId: string) => Promise<void>;
}

export default function ExpirySwapMarketplace({
  swaps,
  onAdvanceSwap,
}: ExpirySwapMarketplaceProps) {
  const totalAtRisk = swaps.reduce((s, o) => s + o.originalValue, 0);
  const totalRecoverable = swaps.reduce((s, o) => s + o.recoveryValue, 0);
  const alreadyRecovered = swaps
    .filter((o) => o.status === "Value Recovered")
    .reduce((s, o) => s + o.recoveryValue, 0);

  return (
    <div className="space-y-6">
      {/* Top Value-Recovery Hero Banner */}
      <div className="glass-card holo-border mat-quantum-carbon p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-1 text-[11px] font-bold text-fuchsia-300">
              <Sparkles className="h-3.5 w-3.5" />
              EXCLUSIVE TO PHARMINVIN — ZERO-EXPIRY B2B SWAP NETWORK
            </div>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white">
              Hyperlocal Expiry-Rescue Exchange
            </h2>
            <p className="mt-1 text-xs text-slate-300 max-w-2xl">
              Instead of writing off 15–60 day near-expiry medicines as 100% dead loss, Pharminvin matches your slow stock with nearby high-burn hospitals and pharmacies within 10 km that consume it before expiry.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5">
              <div className="text-[10px] uppercase text-slate-400">At-Risk Stock</div>
              <div className="font-display text-lg font-bold text-rose-400">
                ₹{totalAtRisk.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2.5">
              <div className="text-[10px] uppercase text-cyan-300">Recoverable</div>
              <div className="font-display text-lg font-bold text-cyan-300">
                ₹{totalRecoverable.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5">
              <div className="text-[10px] uppercase text-emerald-300">Recovered</div>
              <div className="font-display text-lg font-bold text-emerald-300">
                ₹{alreadyRecovered.toLocaleString("en-IN")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Matched B2B Swap Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {swaps.map((offer) => (
          <SpatialCard
            key={offer.id}
            glowColor="rgba(236, 72, 153, 0.25)"
            className="p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] font-bold text-cyan-500 dark:text-cyan-300">
                    {offer.batchId}
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {offer.medicineName}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {offer.saltComposition}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                    offer.status === "Value Recovered"
                      ? "bg-emerald-500/20 text-emerald-500 dark:text-emerald-300"
                      : offer.status === "Swap Dispatched"
                      ? "bg-cyan-500/20 text-cyan-600 dark:text-cyan-300"
                      : "bg-fuchsia-500/20 text-fuchsia-600 dark:text-fuchsia-300"
                  }`}
                >
                  {offer.status}
                </span>
              </div>

              {/* Matched High-Burn Nearby Buyer */}
              <div className="mt-4 rounded-xl border border-violet-400/25 bg-violet-500/10 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <Building2 className="h-3.5 w-3.5 text-violet-400" />
                    {offer.matchedPartner}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-cyan-600 dark:text-cyan-300 font-semibold">
                    <MapPin className="h-3 w-3" /> {offer.distanceKm} km
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-300">
                  <span>{offer.partnerCity}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                    <TrendingUp className="h-3 w-3" />
                    Consumes {offer.partnerDailyDemand} units/day (Clears in{" "}
                    {Math.ceil(offer.unitsAvailable / offer.partnerDailyDemand)}d)
                  </span>
                </div>
              </div>

              {/* Financial Recovery Metrics */}
              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-2.5">
                  <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                    <Clock className="h-3 w-3 text-rose-400" /> Expiry
                  </div>
                  <div className="font-bold text-rose-500 mt-0.5">
                    {offer.daysToExpiry} days
                  </div>
                </div>
                <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-2.5">
                  <div className="text-[10px] text-slate-400">Qty Listed</div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {offer.unitsAvailable} packs
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-2.5">
                  <div className="text-[10px] text-emerald-500 flex items-center justify-center gap-1">
                    <BadgeIndianRupee className="h-3 w-3" /> Recovery
                  </div>
                  <div className="font-bold text-emerald-500 mt-0.5">
                    ₹{offer.recoveryValue.toLocaleString("en-IN")} ({offer.recoveryPercent}%)
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Original Value: ₹{offer.originalValue.toLocaleString("en-IN")}
              </span>

              {offer.status === "Value Recovered" ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Settled via UPI-B2B
                </span>
              ) : (
                <button
                  onClick={() => onAdvanceSwap(offer.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-glow-violet hover:brightness-110 transition"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  {offer.status === "Matched"
                    ? "Execute Instant B2B Swap"
                    : "Confirm Delivery & Settle"}
                </button>
              )}
            </div>
          </SpatialCard>
        ))}
      </div>
    </div>
  );
}
