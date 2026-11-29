"use client";

import React, { useMemo, useState } from "react";
import {
  BadgeCheck,
  Clock,
  MapPin,
  RefreshCw,
  ShoppingCart,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import {
  InventoryBatch,
  RestockOrder,
  RestockOrderItem,
  Supplier,
} from "@/types/pharminvin";
import SpatialCard from "./SpatialCard";

interface SupplierOptimizerProps {
  suppliers: Supplier[];
  batches: InventoryBatch[];
  orders: RestockOrder[];
  onCreateOrder: (payload: {
    supplierId: string;
    supplierName: string;
    etaHours: number;
    items: RestockOrderItem[];
  }) => Promise<void>;
  onAdvanceOrder: (orderId: string) => Promise<void>;
}

export default function SupplierOptimizer({
  suppliers,
  batches,
  orders,
  onCreateOrder,
  onAdvanceOrder,
}: SupplierOptimizerProps) {
  const [priority, setPriority] = useState<"balanced" | "speed" | "price">("balanced");
  const [generating, setGenerating] = useState(false);

  const rankedSuppliers = useMemo(() => {
    const w =
      priority === "speed"
        ? { price: 0.2, proximity: 0.5, trust: 0.3 }
        : priority === "price"
        ? { price: 0.55, proximity: 0.15, trust: 0.3 }
        : { price: 0.35, proximity: 0.3, trust: 0.35 };

    return [...suppliers]
      .map((s) => {
        const priceScore = Math.max(0, Math.min(100, (1.15 - s.unitPriceMultiplier) * 280));
        const proximityScore = Math.max(15, 100 - s.distanceKm * 0.12);
        const composite =
          priceScore * w.price + proximityScore * w.proximity + s.aiTrustScore * w.trust;
        return { ...s, compositeScore: Number(composite.toFixed(1)) };
      })
      .sort((a, b) => b.compositeScore - a.compositeScore);
  }, [suppliers, priority]);

  const autoRestockItems: RestockOrderItem[] = useMemo(() => {
    const candidates = batches.filter((b) => {
      const days = Math.ceil((new Date(b.expiryDate).getTime() - Date.now()) / 86400000);
      return b.status === "active" && (b.sealedStrips <= b.reorderPoint || days <= 45);
    });
    const mult = rankedSuppliers[0]?.unitPriceMultiplier ?? 0.93;
    return candidates.map((b) => {
      const days = Math.ceil((new Date(b.expiryDate).getTime() - Date.now()) / 86400000);
      const qty = Math.max(60, b.reorderPoint * 2 - b.sealedStrips);
      return {
        batchName: b.name,
        saltComposition: b.saltComposition,
        quantity: qty,
        unitPrice: Math.round(b.unitPrice * mult),
        reason:
          days <= 45
            ? `Expiring in ${Math.max(0, days)}d (FEFO Replace)`
            : `Below ROP (${b.sealedStrips}/${b.reorderPoint})`,
      };
    });
  }, [batches, rankedSuppliers]);

  const estimatedTotal = autoRestockItems.reduce(
    (sum, i) => sum + i.quantity * i.unitPrice,
    0
  );

  const handleOneClickRestock = async (supplier: Supplier) => {
    if (autoRestockItems.length === 0) return;
    setGenerating(true);
    const ratio =
      supplier.unitPriceMultiplier / (rankedSuppliers[0]?.unitPriceMultiplier || 1);
    await onCreateOrder({
      supplierId: supplier.id,
      supplierName: supplier.name,
      etaHours: supplier.estDeliveryHours,
      items: autoRestockItems.map((it) => ({
        ...it,
        unitPrice: Math.round(it.unitPrice * ratio),
      })),
    });
    setGenerating(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass-card holo-border p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Multi-Distributor Independence Engine (Zero Captive Wholesaler Lock-In)
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
              {autoRestockItems.length} Critical SKUs Queued · Best Match:{" "}
              <span className="text-cyan-500 dark:text-cyan-300">
                {rankedSuppliers[0]?.name}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Estimated Smart PO Value:{" "}
              <strong className="text-slate-900 dark:text-white">
                ₹{estimatedTotal.toLocaleString("en-IN")}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex rounded-xl bg-slate-100 dark:bg-white/5 p-1 text-xs">
              {(["balanced", "speed", "price"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setPriority(m)}
                  className={`rounded-lg px-3 py-1.5 font-semibold capitalize transition ${
                    priority === m
                      ? "bg-white dark:bg-violet-600/50 text-violet-700 dark:text-cyan-200 shadow-sm"
                      : "text-slate-400"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {rankedSuppliers[0] && (
              <button
                disabled={generating || autoRestockItems.length === 0}
                onClick={() => handleOneClickRestock(rankedSuppliers[0])}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-cyan-400 to-fuchsia-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-glow-cyan hover:brightness-110 disabled:opacity-50"
              >
                <Zap className="h-3.5 w-3.5" />
                {generating ? "Dispatching PO..." : "1-Click Smart Restock PO"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {rankedSuppliers.map((sup, idx) => (
          <SpatialCard
            key={sup.id}
            glowColor="rgba(139, 92, 246, 0.25)"
            className={`p-5 ${idx === 0 ? "border-cyan-400/50" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold text-slate-950">
                    #{idx + 1}
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {sup.name}
                  </h3>
                </div>
                <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                    {sup.city} ({sup.distanceKm} km)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-violet-400" />
                    ETA {sup.estDeliveryHours}h
                  </span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] uppercase text-slate-400">AI Score</div>
                <div className="font-display text-2xl font-bold text-cyan-500 dark:text-cyan-300">
                  {sup.compositeScore}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-2.5">
                <div className="text-[10px] text-slate-400">Trust Score</div>
                <div className="font-bold text-sm text-emerald-500">
                  {sup.aiTrustScore}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-2.5">
                <div className="text-[10px] text-slate-400">Price Index</div>
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {Math.round(sup.unitPriceMultiplier * 100)}% MRP
                </div>
              </div>
              <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-2.5">
                <div className="text-[10px] text-slate-400">Cold-Chain</div>
                <div className="inline-flex items-center gap-1 font-bold text-xs text-cyan-500 dark:text-cyan-300">
                  <BadgeCheck className="h-3.5 w-3.5" /> GDP Cert
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {sup.specialties.map((sp) => (
                  <span
                    key={sp}
                    className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-200"
                  >
                    {sp}
                  </span>
                ))}
              </div>
              <button
                onClick={() => handleOneClickRestock(sup)}
                disabled={generating || autoRestockItems.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-400/20"
              >
                <ShoppingCart className="h-3.5 w-3.5" /> Order Here
              </button>
            </div>
          </SpatialCard>
        ))}
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-cyan-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Live Procurement Pipeline
            </h3>
          </div>
          <span className="text-xs text-slate-400">{orders.length} active PO(s)</span>
        </div>

        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-cyan-500 dark:text-cyan-300">
                    {order.orderCode}
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {order.supplierName}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {order.items.length} SKU(s) · Total:{" "}
                  <strong className="text-slate-900 dark:text-white">
                    ₹{order.totalCost.toLocaleString("en-IN")}
                  </strong>{" "}
                  · ETA: {order.etaHours === 0 ? "Arrived" : `${order.etaHours}h`}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    order.status === "Delivered"
                      ? "bg-emerald-500/20 text-emerald-500"
                      : "bg-violet-500/20 text-violet-600 dark:text-cyan-300"
                  }`}
                >
                  {order.status}
                </span>

                {order.status !== "Delivered" && (
                  <button
                    onClick={() => onAdvanceOrder(order.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-white/15 px-3 py-1.5 text-[11px] font-semibold hover:border-cyan-400"
                  >
                    <RefreshCw className="h-3 w-3" /> Advance Status
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
