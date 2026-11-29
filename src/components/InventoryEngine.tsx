"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Fingerprint,
  Lightbulb,
  Lock,
  PackagePlus,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { InventoryBatch, StorageZone } from "@/types/pharminvin";

interface InventoryEngineProps {
  batches: InventoryBatch[];
  zones: StorageZone[];
  onAddBatch: (batch: Omit<InventoryBatch, "id" | "status">) => Promise<void>;
  onBatchAction: (
    id: string,
    action: "dispense" | "quarantine" | "restock" | "recall" | "rescue",
    amount?: number
  ) => Promise<void>;
  onLocateIn3D: (drawerCode: string) => void;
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
  const [expiryFilter, setExpiryFilter] = useState<
    "all" | "30" | "60" | "90" | "recalled" | "quarantined"
  >("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    batchId: `PHV-${Math.floor(1000 + Math.random() * 9000)}`,
    name: "",
    genericName: "",
    manufacturer: "Cipla Ltd.",
    category: "Antibiotics" as InventoryBatch["category"],
    manufactureDate: new Date().toISOString().split("T")[0],
    expiryDate: new Date(Date.now() + 180 * 86400000).toISOString().split("T")[0],
    quantity: 120,
    reorderPoint: 80,
    unitPrice: 245,
    marginPercent: 26,
    shelfZoneId: "zone-ambient-c",
    drawerCode: "R3-D1",
    moleculeTwin: "Generic Bioequivalent (+12% Margin)",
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
          b.recallStatus === "verified" &&
          b.quantity > 0 &&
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
    return batches
      .filter((b) => {
        const q = search.toLowerCase();
        const matchesSearch =
          b.name.toLowerCase().includes(q) ||
          b.genericName.toLowerCase().includes(q) ||
          b.batchId.toLowerCase().includes(q) ||
          b.drawerCode.toLowerCase().includes(q) ||
          b.moleculeTwin.toLowerCase().includes(q);

        const matchesCategory =
          categoryFilter === "All" || b.category === categoryFilter;

        const d = daysToExpiry(b.expiryDate);
        let matchesExpiry = true;
        if (expiryFilter === "30") matchesExpiry = d <= 30 && b.status === "active";
        else if (expiryFilter === "60")
          matchesExpiry = d > 30 && d <= 60 && b.status === "active";
        else if (expiryFilter === "90")
          matchesExpiry = d > 60 && d <= 90 && b.status === "active";
        else if (expiryFilter === "recalled")
          matchesExpiry = b.recallStatus === "recalled";
        else if (expiryFilter === "quarantined")
          matchesExpiry = b.status === "quarantined";

        return matchesSearch && matchesCategory && matchesExpiry;
      })
      .sort(
        (a, b) =>
          new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
      );
  }, [batches, search, categoryFilter, expiryFilter]);

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const zone = zones.find((z) => z.id === form.shelfZoneId) || zones[0];
    await onAddBatch({
      ...form,
      quantity: Number(form.quantity),
      reorderPoint: Number(form.reorderPoint),
      unitPrice: Number(form.unitPrice),
      marginPercent: Number(form.marginPercent),
      shelfZoneLabel: `${zone.name} [${zone.minTemp}°C–${zone.maxTemp}°C]`,
      walkMeters: Number((2 + Math.random() * 5).toFixed(1)),
      potencyPercent: 99.8,
      gs1Hash: `GS1-890${Math.floor(1 + Math.random() * 8)}-${Math.random()
        .toString(16)
        .slice(2, 6)
        .toUpperCase()}`,
      recallStatus: "verified",
    });
    setSubmitting(false);
    setShowAddModal(false);
    setForm((prev) => ({
      ...prev,
      batchId: `PHV-${Math.floor(1000 + Math.random() * 9000)}`,
      name: "",
      genericName: "",
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top FEFO & CDSCO Recall Spotlight */}
      <div className="glass-card p-5 border-violet-400/35">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              FEFO + Molecular Potency + GS1 Anti-Counterfeit Matrix
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
              {fefoQueue[0]
                ? `Next Mandatory Dispatch: ${fefoQueue[0].name} (Drawer ${fefoQueue[0].drawerCode})`
                : "All FEFO queues cleared"}
            </h2>
            {fefoQueue[0] && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Expires in{" "}
                <strong className="text-rose-500">
                  {daysToExpiry(fefoQueue[0].expiryDate)} days
                </strong>{" "}
                · Molecular Potency:{" "}
                <strong className="text-emerald-400">
                  {fefoQueue[0].potencyPercent}%
                </strong>{" "}
                · GS1 Hash:{" "}
                <span className="font-mono text-cyan-400">{fefoQueue[0].gs1Hash}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {fefoQueue[0] && (
              <button
                onClick={() => onBatchAction(fefoQueue[0].id, "dispense", 10)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 transition"
              >
                Dispense 10 (FEFO #1)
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-500 dark:text-rose-300"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Quarantine Expired ({expiredActiveBatches.length})
              </button>
            )}

            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-700 dark:text-cyan-200 hover:bg-violet-500/25 transition"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              Add New Batch
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine, Drawer (e.g. R1-D1), Molecule Twin, or Batch ID..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0B071D]/80 pl-10 pr-4 py-2 text-xs focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0B071D]/80 px-3 py-2 text-xs font-medium"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {(
            [
              { id: "all", label: "All" },
              { id: "30", label: "30d Critical" },
              { id: "60", label: "60d Warn" },
              { id: "recalled", label: "CDSCO Recalled" },
              { id: "quarantined", label: "Quarantined" },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              onClick={() => setExpiryFilter(pill.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                expiryFilter === pill.id
                  ? "bg-violet-500/25 border-cyan-400 text-violet-900 dark:text-cyan-200"
                  : "border-slate-300 dark:border-white/10 bg-white/60 dark:bg-[#0B071D]/60 text-slate-600 dark:text-slate-300"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quantum Super-Table with Exclusive Columns */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#060314]/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-200/80">
                <th className="py-3.5 px-4">Batch &amp; Medicine</th>
                <th className="py-3.5 px-4">3D Drawer LED</th>
                <th className="py-3.5 px-4">Potency % (MKT)</th>
                <th className="py-3.5 px-4">GS1 / CDSCO Shield</th>
                <th className="py-3.5 px-4">AI Molecule Twin</th>
                <th className="py-3.5 px-4">Stock &amp; Expiry</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/5 text-xs">
              {filteredBatches.map((batch) => {
                const days = daysToExpiry(batch.expiryDate);
                const isRecalled = batch.recallStatus === "recalled";

                return (
                  <tr
                    key={batch.id}
                    className={`transition hover:bg-violet-500/[0.06] ${
                      isRecalled ? "bg-rose-500/10" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {batch.name}
                      </div>
                      <div className="text-[11px] font-mono text-cyan-600 dark:text-cyan-300">
                        {batch.batchId} · {batch.manufacturer}
                      </div>
                    </td>

                    {/* Exclusive Column 1: 3D Pick-to-Light Drawer Coordinate */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => onLocateIn3D(batch.drawerCode)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25 transition"
                        title="Illuminate this exact drawer in the 3D Rack Twin"
                      >
                        <Lightbulb className="h-3 w-3 text-amber-400" />
                        {batch.drawerCode}
                      </button>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {batch.walkMeters}m walk path
                      </div>
                    </td>

                    {/* Exclusive Column 2: Live Molecular Potency % (MKT) */}
                    <td className="py-3.5 px-4">
                      <div
                        className={`font-display text-sm font-bold ${
                          batch.potencyPercent < 88
                            ? "text-rose-500"
                            : batch.potencyPercent < 96
                            ? "text-amber-400"
                            : "text-emerald-500 dark:text-emerald-400"
                        }`}
                      >
                        {batch.potencyPercent.toFixed(1)}%
                      </div>
                      <div className="mt-1 h-1.5 w-20 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                        <div
                          style={{ width: `${batch.potencyPercent}%` }}
                          className={`h-full rounded-full ${
                            batch.potencyPercent < 88
                              ? "bg-rose-500"
                              : batch.potencyPercent < 96
                              ? "bg-amber-400"
                              : "bg-gradient-to-r from-violet-400 to-cyan-400"
                          }`}
                        />
                      </div>
                    </td>

                    {/* Exclusive Column 3: GS1 / CDSCO Integrity Shield */}
                    <td className="py-3.5 px-4">
                      {isRecalled ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/25 border border-rose-500/50 px-2.5 py-0.5 text-[10px] font-bold text-rose-500 dark:text-rose-200 animate-pulse">
                          <Lock className="h-3 w-3" /> CDSCO RECALL LOCK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-300">
                          <Fingerprint className="h-3 w-3" />
                          {batch.gs1Hash}
                        </span>
                      )}
                    </td>

                    {/* Exclusive Column 4: AI Molecule Twin (Margin Arbitrage) */}
                    <td className="py-3.5 px-4">
                      <div className="text-[11px] font-medium text-violet-700 dark:text-violet-200">
                        {batch.moleculeTwin}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Current Margin: {batch.marginPercent}%
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {batch.quantity} units{" "}
                        <span className="font-normal text-slate-400">
                          (₹{(batch.quantity * batch.unitPrice).toLocaleString("en-IN")})
                        </span>
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          days <= 0
                            ? "text-rose-500"
                            : days <= 30
                            ? "text-rose-400"
                            : days <= 60
                            ? "text-amber-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {batch.status === "rescued"
                          ? "B2B Rescued"
                          : days <= 0
                          ? `Expired (${Math.abs(days)}d ago)`
                          : `Exp: ${days}d left`}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {batch.status === "active" && !isRecalled && days > 0 && (
                          <button
                            onClick={() => onBatchAction(batch.id, "dispense", 10)}
                            className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-200 hover:bg-cyan-500/25"
                          >
                            -10
                          </button>
                        )}
                        <button
                          onClick={() => onBatchAction(batch.id, "recall")}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                            isRecalled
                              ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                              : "border-rose-500/40 bg-rose-500/15 text-rose-500 dark:text-rose-300 hover:bg-rose-500/25"
                          }`}
                          title="Simulate instant CDSCO Recall Lock"
                        >
                          {isRecalled ? "Unlock" : "CDSCO Lock"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Batch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="glass-card holo-border w-full max-w-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Register Batch into 3D Drawer &amp; GS1 Ledger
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
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050312] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Medicine Name</label>
                <input
                  required
                  placeholder="e.g. Azithral 500mg"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050312] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Generic Salt</label>
                <input
                  required
                  placeholder="Azithromycin 500mg"
                  value={form.genericName}
                  onChange={(e) =>
                    setForm({ ...form, genericName: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050312] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">
                  3D Drawer Slot (Pick-to-Light)
                </label>
                <select
                  value={form.drawerCode}
                  onChange={(e) =>
                    setForm({ ...form, drawerCode: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050312] px-3 py-2"
                >
                  {[
                    "R1-D1", "R1-D2", "R1-D3", "R1-D4",
                    "R2-D1", "R2-D2", "R2-D3", "R2-D4",
                    "R3-D1", "R3-D2", "R3-D3", "R3-D4",
                    "R4-D1", "R4-D2", "R4-D3", "R4-D4",
                  ].map((d) => (
                    <option key={d} value={d}>
                      Drawer {d}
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
                  onChange={(e) =>
                    setForm({ ...form, expiryDate: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050312] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Quantity &amp; Price (₹)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050312] px-3 py-2"
                  />
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.unitPrice}
                    onChange={(e) =>
                      setForm({ ...form, unitPrice: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050312] px-3 py-2"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1">
                  AI Molecule Twin (Bioequivalent Substitute)
                </label>
                <input
                  value={form.moleculeTwin}
                  onChange={(e) =>
                    setForm({ ...form, moleculeTwin: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050312] px-3 py-2"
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
                  {submitting ? "Allocating..." : "Register & Light Up Drawer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
