"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Lightbulb,
  PackagePlus,
  Scissors,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { InventoryBatch, ScheduleClass, StorageZone } from "@/types/pharminvin";

interface InventoryEngineProps {
  batches: InventoryBatch[];
  zones: StorageZone[];
  onAddBatch: (
    batch: Omit<InventoryBatch, "id" | "status" | "gs1Hash" | "gs1Verified">
  ) => Promise<void>;
  onBatchAction: (
    id: string,
    action:
      | "dispense_strip"
      | "dispense_loose"
      | "quarantine"
      | "recall_freeze"
      | "verify_gs1"
      | "restock",
    amount?: number
  ) => Promise<void>;
  onLocateIn3D: (batchId: string) => void;
}

function daysToExpiry(expiryDate: string): number {
  return Math.ceil(
    (new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
}

export default function InventoryEngine({
  batches,
  zones,
  onAddBatch,
  onBatchAction,
  onLocateIn3D,
}: InventoryEngineProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [scheduleFilter, setScheduleFilter] = useState<string>("All");
  const [expiryFilter, setExpiryFilter] = useState<
    "all" | "30" | "60" | "90" | "locked"
  >("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    batchId: `PHV-${Math.floor(1000 + Math.random() * 9000)}`,
    name: "",
    saltComposition: "",
    manufacturer: "Cipla Ltd.",
    category: "Antibiotics" as InventoryBatch["category"],
    scheduleClass: "Sch-H1" as ScheduleClass,
    drawerCode: `R1-S2-D${Math.floor(13 + Math.random() * 40)}`,
    rackZone: "Rack A (Fast-Movers)" as InventoryBatch["rackZone"],
    manufactureDate: new Date().toISOString().split("T")[0],
    expiryDate: new Date(Date.now() + 210 * 86400000).toISOString().split("T")[0],
    sealedStrips: 120,
    looseTablets: 0,
    tabletsPerStrip: 10,
    reorderPoint: 80,
    unitPrice: 245,
    marginPercent: 24,
    bioequivalentAlt: "",
    altMarginUplift: 11,
    shelfZoneId: "zone-ambient-c",
    velocity: "fast" as InventoryBatch["velocity"],
  });

  const categories = [
    "All",
    "Biologics & Insulin",
    "Vaccines",
    "Cardiology",
    "Antibiotics",
    "Analgesics",
    "Oncology",
    "Respiratory",
  ];

  const fefoQueue = useMemo(() => {
    return batches
      .filter(
        (b) =>
          b.status === "active" &&
          (b.sealedStrips > 0 || b.looseTablets > 0) &&
          daysToExpiry(b.expiryDate) > 0
      )
      .sort(
        (a, b) =>
          new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
      );
  }, [batches]);

  const expiredActiveBatches = useMemo(
    () =>
      batches.filter(
        (b) => b.status === "active" && daysToExpiry(b.expiryDate) <= 0
      ),
    [batches]
  );

  const filteredBatches = useMemo(() => {
    const q = search.toLowerCase();
    return batches
      .filter((b) => {
        const matchesSearch =
          b.name.toLowerCase().includes(q) ||
          b.saltComposition.toLowerCase().includes(q) ||
          b.batchId.toLowerCase().includes(q) ||
          b.drawerCode.toLowerCase().includes(q) ||
          b.gs1Hash.toLowerCase().includes(q);
        const matchesCat =
          categoryFilter === "All" || b.category === categoryFilter;
        const matchesSch =
          scheduleFilter === "All" || b.scheduleClass === scheduleFilter;

        const d = daysToExpiry(b.expiryDate);
        let matchesExpiry = true;
        if (expiryFilter === "30") matchesExpiry = d <= 30 && b.status === "active";
        else if (expiryFilter === "60")
          matchesExpiry = d > 30 && d <= 60 && b.status === "active";
        else if (expiryFilter === "90")
          matchesExpiry = d > 60 && d <= 90 && b.status === "active";
        else if (expiryFilter === "locked")
          matchesExpiry = b.status === "quarantined" || b.status === "recalled";

        return matchesSearch && matchesCat && matchesSch && matchesExpiry;
      })
      .sort(
        (a, b) =>
          new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
      );
  }, [batches, search, categoryFilter, scheduleFilter, expiryFilter]);

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const zone = zones.find((z) => z.id === form.shelfZoneId) || zones[0];
    await onAddBatch({
      ...form,
      sealedStrips: Number(form.sealedStrips),
      looseTablets: Number(form.looseTablets),
      tabletsPerStrip: Number(form.tabletsPerStrip),
      reorderPoint: Number(form.reorderPoint),
      unitPrice: Number(form.unitPrice),
      marginPercent: Number(form.marginPercent),
      altMarginUplift: form.bioequivalentAlt ? Number(form.altMarginUplift) : 0,
      bioequivalentAlt: form.bioequivalentAlt.trim() || undefined,
      shelfZoneLabel: `${zone.name} [${zone.minTemp}°C–${zone.maxTemp}°C]`,
    });
    setSubmitting(false);
    setShowAddModal(false);
    setForm((prev) => ({
      ...prev,
      batchId: `PHV-${Math.floor(1000 + Math.random() * 9000)}`,
      drawerCode: `R1-S2-D${Math.floor(13 + Math.random() * 40)}`,
      name: "",
      saltComposition: "",
      bioequivalentAlt: "",
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top FEFO & Pick-to-Light Command Banner */}
      <div className="glass-card holo-border p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              FEFO Automation + Loose-Strip Ledger + CDSCO Schedule H1 &amp; GS1 Shield
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
              {fefoQueue[0]
                ? `Next Mandatory Dispatch: ${fefoQueue[0].name} — Bin ${fefoQueue[0].drawerCode}`
                : "All FEFO queues cleared"}
            </h2>
            {fefoQueue[0] && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Expires in{" "}
                <strong className="text-rose-500">
                  {daysToExpiry(fefoQueue[0].expiryDate)}d
                </strong>{" "}
                · {fefoQueue[0].sealedStrips} strips + {fefoQueue[0].looseTablets}{" "}
                loose tabs · {fefoQueue[0].shelfZoneLabel}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {fefoQueue[0] && (
              <button
                onClick={() => onBatchAction(fefoQueue[0].id, "dispense_strip", 5)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-glow-cyan hover:brightness-110 transition"
              >
                Dispense 5 Strips (FEFO #1)
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}

            {expiredActiveBatches.length > 0 && (
              <button
                onClick={() =>
                  expiredActiveBatches.forEach((b) =>
                    onBatchAction(b.id, "quarantine")
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/45 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-500 dark:text-rose-300 hover:bg-rose-500/25"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Quarantine Expired ({expiredActiveBatches.length})
              </button>
            )}

            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-700 dark:text-violet-200 hover:bg-violet-500/25"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              Add Batch &amp; Drawer
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-cyan-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine, salt, Drawer Bin (R1-S1-D04), Batch ID, or GS1 hash..."
            className="w-full rounded-xl border border-violet-300/60 dark:border-white/10 bg-white/80 dark:bg-[#09051C]/80 pl-10 pr-4 py-2 text-xs focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-violet-300/60 dark:border-white/10 bg-white/80 dark:bg-[#09051C]/80 px-3 py-2 text-xs font-medium"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={scheduleFilter}
            onChange={(e) => setScheduleFilter(e.target.value)}
            className="rounded-xl border border-violet-300/60 dark:border-white/10 bg-white/80 dark:bg-[#09051C]/80 px-3 py-2 text-xs font-medium"
          >
            {["All", "OTC", "Sch-H", "Sch-H1", "Sch-X"].map((sc) => (
              <option key={sc} value={sc}>
                {sc === "All" ? "All Schedules" : sc}
              </option>
            ))}
          </select>

          {(
            [
              { id: "all", label: "All" },
              { id: "30", label: "30d Critical" },
              { id: "60", label: "60d Warn" },
              { id: "90", label: "90d Watch" },
              { id: "locked", label: "Locked / Recalled" },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              onClick={() => setExpiryFilter(pill.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                expiryFilter === pill.id
                  ? "bg-violet-500/25 border-cyan-400 text-violet-900 dark:text-cyan-200"
                  : "border-slate-300 dark:border-white/10 bg-white/60 dark:bg-white/5 text-slate-500 dark:text-slate-300"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Differentiator Inventory Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-violet-200/70 dark:border-white/10 bg-slate-100/80 dark:bg-[#060215]/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-3.5">3D Drawer / Batch</th>
                <th className="py-3.5 px-3.5">Medicine &amp; Salt</th>
                <th className="py-3.5 px-3.5">CDSCO &amp; GS1 Shield</th>
                <th className="py-3.5 px-3.5">Sealed + Loose Ledger</th>
                <th className="py-3.5 px-3.5">AI Margin Arbitrage</th>
                <th className="py-3.5 px-3.5">FEFO Tier</th>
                <th className="py-3.5 px-3.5 text-right">Store Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/5 text-xs">
              {filteredBatches.map((batch) => {
                const days = daysToExpiry(batch.expiryDate);
                const isNextFefo = fefoQueue[0]?.id === batch.id;
                const isLocked =
                  batch.status === "recalled" || batch.status === "quarantined";

                return (
                  <tr
                    key={batch.id}
                    className={`transition hover:bg-violet-500/5 ${
                      isNextFefo ? "bg-cyan-500/5" : ""
                    }`}
                  >
                    {/* 3D Drawer Locator Column */}
                    <td className="py-3.5 px-3.5">
                      <button
                        onClick={() => onLocateIn3D(batch.id)}
                        title="Light up this exact drawer in the 3D Store Twin"
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-2 py-1 font-mono text-[11px] font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-400/20"
                      >
                        <Lightbulb className="h-3 w-3" />
                        {batch.drawerCode}
                      </button>
                      <div className="mt-1 font-mono text-[10px] text-slate-400">
                        {batch.batchId}
                      </div>
                    </td>

                    {/* Medicine & Salt */}
                    <td className="py-3.5 px-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {batch.name}
                      </div>
                      <div className="text-[11px] text-violet-600 dark:text-violet-300">
                        {batch.saltComposition}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {batch.manufacturer} · {batch.rackZone}
                      </div>
                    </td>

                    {/* CDSCO Schedule + GS1 Counterfeit Verification */}
                    <td className="py-3.5 px-3.5">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          batch.scheduleClass === "Sch-X"
                            ? "bg-rose-500/20 text-rose-500 dark:text-rose-300"
                            : batch.scheduleClass === "Sch-H1"
                            ? "bg-amber-500/20 text-amber-600 dark:text-amber-300"
                            : "bg-violet-500/15 text-violet-600 dark:text-violet-300"
                        }`}
                      >
                        {batch.scheduleClass}
                      </span>
                      <div className="mt-1 text-[10px] font-mono">
                        {batch.gs1Verified ? (
                          <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                            <ShieldCheck className="h-3 w-3" /> {batch.gs1Hash.slice(0, 12)}
                          </span>
                        ) : (
                          <button
                            onClick={() => onBatchAction(batch.id, "verify_gs1")}
                            className="inline-flex items-center gap-1 text-rose-400 underline font-semibold"
                          >
                            <ShieldAlert className="h-3 w-3" /> Verify GS1
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Sealed Strips + Loose Cut-Tablet Ledger */}
                    <td className="py-3.5 px-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {batch.sealedStrips}{" "}
                        <span className="font-normal text-slate-400">strips</span>
                      </div>
                      <div className="text-[11px] text-cyan-600 dark:text-cyan-300 font-semibold">
                        + {batch.looseTablets} loose tabs{" "}
                        <span className="text-slate-400 font-normal">
                          ({batch.tabletsPerStrip}/strip)
                        </span>
                      </div>
                    </td>

                    {/* AI Salt-Substitution Margin Arbitrage */}
                    <td className="py-3.5 px-3.5">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        Base Margin: {batch.marginPercent}%
                      </div>
                      {batch.bioequivalentAlt ? (
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-300 font-semibold mt-0.5 max-w-[180px] truncate">
                          Alt: {batch.bioequivalentAlt} (+{batch.altMarginUplift}%)
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400">Sole biologic SKU</div>
                      )}
                    </td>

                    {/* Expiry Tier */}
                    <td className="py-3.5 px-3.5">
                      {batch.status === "recalled" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/25 px-2.5 py-0.5 text-[10px] font-bold text-rose-400 animate-pulse">
                          <Ban className="h-3 w-3" /> RECALL LOCKED
                        </span>
                      ) : batch.status === "quarantined" ? (
                        <span className="rounded-full bg-slate-500/25 px-2.5 py-0.5 text-[10px] font-bold text-slate-400">
                          Quarantined
                        </span>
                      ) : days <= 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/25 px-2.5 py-0.5 text-[10px] font-bold text-rose-400 animate-pulse">
                          <AlertTriangle className="h-3 w-3" /> EXPIRED
                        </span>
                      ) : days <= 30 ? (
                        <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-400">
                          {days}d Critical
                        </span>
                      ) : days <= 60 ? (
                        <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-500 dark:text-amber-300">
                          {days}d Warn
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-500 dark:text-emerald-300">
                          {days}d Safe
                        </span>
                      )}
                      <div className="text-[10px] font-mono text-slate-400 mt-1">
                        Exp {batch.expiryDate}
                      </div>
                    </td>

                    {/* Store Actions */}
                    <td className="py-3.5 px-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {!isLocked && days > 0 && (
                          <>
                            <button
                              onClick={() =>
                                onBatchAction(batch.id, "dispense_strip", 5)
                              }
                              className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-2 py-1 text-[10px] font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-400/20"
                            >
                              -5 Strips
                            </button>
                            {batch.tabletsPerStrip > 1 && (
                              <button
                                onClick={() =>
                                  onBatchAction(batch.id, "dispense_loose", 2)
                                }
                                title="Sell 2 loose cut tablets (auto-opens strip if needed)"
                                className="inline-flex items-center gap-1 rounded-lg border border-violet-400/40 bg-violet-500/15 px-2 py-1 text-[10px] font-bold text-violet-700 dark:text-violet-200 hover:bg-violet-500/25"
                              >
                                <Scissors className="h-3 w-3" /> -2 Loose
                              </button>
                            )}
                          </>
                        )}
                        {!isLocked && (
                          <button
                            onClick={() =>
                              onBatchAction(batch.id, "recall_freeze")
                            }
                            title="CDSCO Recall Kill-Switch: Instantly lock drawer"
                            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-[10px] font-bold text-rose-500 dark:text-rose-300 hover:bg-rose-500/20"
                          >
                            Recall Lock
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Batch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4">
          <div className="glass-card holo-border w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Register Batch with 3D Drawer Assignment
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleCreateBatch}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs"
            >
              <div>
                <label className="block font-medium mb-1">Batch ID</label>
                <input
                  required
                  value={form.batchId}
                  onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">3D Drawer Bin Code</label>
                <input
                  required
                  value={form.drawerCode}
                  onChange={(e) => setForm({ ...form, drawerCode: e.target.value })}
                  placeholder="R1-S2-D14"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Medicine Brand Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Telma 40mg"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Exact Salt Composition</label>
                <input
                  required
                  value={form.saltComposition}
                  onChange={(e) =>
                    setForm({ ...form, saltComposition: e.target.value })
                  }
                  placeholder="Telmisartan IP 40mg"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">CDSCO Schedule Class</label>
                <select
                  value={form.scheduleClass}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      scheduleClass: e.target.value as ScheduleClass,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                >
                  {["OTC", "Sch-H", "Sch-H1", "Sch-X"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Physical Rack Zone</label>
                <select
                  value={form.rackZone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      rackZone: e.target.value as InventoryBatch["rackZone"],
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                >
                  {[
                    "Rack A (Fast-Movers)",
                    "Rack B (Cryo Vault)",
                    "Rack C (Schedule H1)",
                    "Rack D (High-Value)",
                  ].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Sealed Strips</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.sealedStrips}
                  onChange={(e) =>
                    setForm({ ...form, sealedStrips: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Unit Price (INR ₹)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.unitPrice}
                  onChange={(e) =>
                    setForm({ ...form, unitPrice: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">
                  Bioequivalent Generic Substitute (Optional)
                </label>
                <input
                  value={form.bioequivalentAlt}
                  onChange={(e) =>
                    setForm({ ...form, bioequivalentAlt: e.target.value })
                  }
                  placeholder="e.g. Telmikind 40 Generic"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-slate-950 px-3 py-2"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-300 dark:border-white/15 px-4 py-2 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-2 font-bold text-slate-950"
                >
                  {submitting ? "Assigning Bin..." : "Save to 3D Drawer Twin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
