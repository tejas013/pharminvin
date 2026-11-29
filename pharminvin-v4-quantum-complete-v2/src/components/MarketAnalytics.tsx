"use client";

import React from "react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { BarChart3, Crosshair, Radar, TrendingUp } from "lucide-react";
import {
  DEMAND_FORECAST_DATA,
  EPIDEMIC_SIGNALS,
  VELOCITY_MATRIX_DATA,
} from "@/lib/seedData";
import { InventoryBatch } from "@/types/pharminvin";

interface MarketAnalyticsProps {
  batches: InventoryBatch[];
  onQuickRestock: (batchId: string) => Promise<void>;
}

const QUADRANT_COLORS: Record<string, string> = {
  "Fast-Mover": "#10B981",
  "Core Steady": "#00F0FF",
  "Slow-Mover": "#A855F7",
  "Critical Watch": "#EC4899",
};

export default function MarketAnalytics({
  batches,
  onQuickRestock,
}: MarketAnalyticsProps) {
  const ropRows = batches
    .filter((b) => b.status === "active")
    .map((b) => {
      const surge = EPIDEMIC_SIGNALS.find(
        (sig) => sig.affectedCategory === b.category
      );
      const mult = surge ? surge.demandMultiplier : 1;
      const baseDaily = b.velocity === "fast" ? 18 : b.velocity === "medium" ? 8 : 3;
      const surgeDaily = Math.round(baseDaily * mult);
      const leadDays = b.shelfZoneId === "zone-ambient-c" ? 3 : 5;
      const aiRop = surgeDaily * leadDays + Math.round(surgeDaily * 3.5);
      const daysCover = Math.max(0, Math.round(b.sealedStrips / surgeDaily));
      return {
        ...b,
        surgeDaily,
        mult,
        aiRop,
        daysCover,
        needsOrder: b.sealedStrips <= aiRop,
      };
    })
    .sort((a, b) => a.daysCover - b.daysCover);

  return (
    <div className="space-y-6">
      {/* EXCLUSIVE: Hyperlocal Epidemic & AQI Surge Demand Radar */}
      <div className="glass-card holo-border p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-fuchsia-500 dark:text-fuchsia-300 mb-3">
          <Radar className="h-4 w-4 animate-spin" />
          Hyperlocal Epidemic, Monsoon &amp; AQI Demand Surge Radar
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {EPIDEMIC_SIGNALS.map((sig) => (
            <div
              key={sig.id}
              className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-3.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">
                  {sig.affectedCategory}
                </span>
                <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold text-fuchsia-500 dark:text-fuchsia-300">
                  {sig.demandMultiplier}x Surge
                </span>
              </div>
              <div className="mt-1 font-semibold text-cyan-600 dark:text-cyan-300">
                {sig.trigger}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-300">
                {sig.recommendedAction}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-card p-5 xl:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-300">
                <TrendingUp className="h-3.5 w-3.5" />
                12-Month Epidemic-Adjusted Demand Forecast
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                Baseline vs. Surge-Adjusted Inventory Volume
              </h3>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-500">
              96.8% Accuracy
            </span>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={DEMAND_FORECAST_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(167,139,250,0.15)" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#09041B",
                    borderColor: "rgba(139,92,246,0.35)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#F8FAFC",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="actual" name="Actual Dispensed" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="coldChainDemand" name="Cold-Chain Share" fill="#00F0FF" radius={[6, 6, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="epidemicAdjusted"
                  name="Epidemic-Adjusted AI Curve"
                  stroke="#EC4899"
                  strokeWidth={2.6}
                  dot={{ r: 3.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 xl:col-span-5">
          <div className="mb-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-300">
              <BarChart3 className="h-3.5 w-3.5" />
              Velocity vs. Store Profit Margin Matrix
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
              Fast-Mover &amp; High-Margin Portfolio
            </h3>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 14, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(167,139,250,0.15)" />
                <XAxis type="number" dataKey="monthlyTurnover" name="Monthly Packs" stroke="#94A3B8" fontSize={11} />
                <YAxis type="number" dataKey="marginPercent" name="Margin %" unit="%" stroke="#94A3B8" fontSize={11} />
                <ZAxis type="number" dataKey="daysOfCover" range={[70, 260]} />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  contentStyle={{
                    backgroundColor: "#09041B",
                    borderColor: "rgba(139,92,246,0.35)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#F8FAFC",
                  }}
                />
                <Scatter name="SKU Portfolio" data={VELOCITY_MATRIX_DATA}>
                  {VELOCITY_MATRIX_DATA.map((entry, idx) => (
                    <Cell key={idx} fill={QUADRANT_COLORS[entry.quadrant] || "#00F0FF"} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
            {Object.entries(QUADRANT_COLORS).map(([label, hex]) => (
              <span key={label} className="inline-flex items-center gap-1.5 text-slate-400">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: hex }} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Surge-Adjusted Reorder-Point (ROP) Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-slate-200/80 dark:border-white/10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-300">
            <Crosshair className="h-3.5 w-3.5" />
            Surge-Adjusted Reorder Point (ROP) Recommendations
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/5 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Medicine / Drawer</th>
                <th className="py-3 px-4">Surge Factor</th>
                <th className="py-3 px-4">Sealed Strips</th>
                <th className="py-3 px-4">AI Surge ROP</th>
                <th className="py-3 px-4">Days Cover</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/5">
              {ropRows.slice(0, 7).map((row) => (
                <tr key={row.id} className="hover:bg-violet-500/5">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    {row.name}
                    <div className="text-[10px] font-mono font-normal text-cyan-500">
                      Bin {row.drawerCode}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        row.mult > 1
                          ? "bg-fuchsia-500/20 text-fuchsia-500 dark:text-fuchsia-300"
                          : "bg-slate-200/70 dark:bg-white/10 text-slate-400"
                      }`}
                    >
                      {row.mult}x ({row.surgeDaily}/day)
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold">{row.sealedStrips}</td>
                  <td className="py-3 px-4 font-mono text-cyan-500 dark:text-cyan-300">
                    {row.aiRop} strips
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-bold ${
                        row.daysCover <= 7
                          ? "text-rose-500"
                          : row.daysCover <= 14
                          ? "text-amber-500"
                          : "text-emerald-500"
                      }`}
                    >
                      {row.daysCover}d
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {row.needsOrder ? (
                      <button
                        onClick={() => onQuickRestock(row.id)}
                        className="rounded-lg bg-gradient-to-r from-violet-500 to-cyan-400 px-3 py-1.5 text-[11px] font-bold text-slate-950"
                      >
                        Top-Up +100
                      </button>
                    ) : (
                      <span className="text-[11px] text-emerald-500 font-bold">
                        Buffer Optimal
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
