"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Coins,
  Command,
  Database,
  Flame,
  LayoutDashboard,
  Lock,
  LogOut,
  Moon,
  Package,
  Search,
  ShieldAlert,
  Sun,
  Thermometer,
  Truck,
  User,
} from "lucide-react";
import {
  AuthUser,
  InventoryBatch,
  RestockOrder,
  RestockOrderItem,
  StorageZone,
  Supplier,
} from "@/types/pharminvin";
import {
  getInitialInventory,
  getInitialOrders,
  getInitialStorageZones,
  getInitialSuppliers,
} from "@/lib/seedData";
import BrandLogo from "./BrandLogo";
import AuthPortal from "./AuthPortal";
import CyberBackground from "./CyberBackground";
import CommandCenter from "./CommandCenter";
import InventoryEngine from "./InventoryEngine";
import ExpiryRescueHub from "./ExpiryRescueHub";
import SmartStorageMonitor from "./SmartStorageMonitor";
import SupplierOptimizer from "./SupplierOptimizer";
import MarketAnalytics from "./MarketAnalytics";

const LS_KEY = "pharminvin_quantum_v4";

export default function PharminvinApp() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState("command");
  const [highlightedDrawer, setHighlightedDrawer] = useState<string | null>("R1-D1");
  const [recoveredCapital, setRecoveredCapital] = useState<number>(48600);
  const [toast, setToast] = useState<string | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [clock, setClock] = useState("");

  const [batches, setBatches] = useState<InventoryBatch[]>(getInitialInventory);
  const [zones, setZones] = useState<StorageZone[]>(getInitialStorageZones);
  const [suppliers, setSuppliers] = useState<Supplier[]>(getInitialSuppliers);
  const [orders, setOrders] = useState<RestockOrder[]>(getInitialOrders);

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((open) => !open);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.user) setUser(parsed.user);
        if (parsed.batches) setBatches(parsed.batches);
        if (parsed.zones) setZones(parsed.zones);
        if (parsed.orders) setOrders(parsed.orders);
        if (typeof parsed.recoveredCapital === "number") {
          setRecoveredCapital(parsed.recoveredCapital);
        }
      }
    } catch {
      // Ignore parse errors
    }

    fetch("/api/orders")
      .then((r) => r.json())
      .then((ordRes) => {
        if (ordRes?.suppliers?.length) setSuppliers(ordRes.suppliers);
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        LS_KEY,
        JSON.stringify({ user, batches, zones, orders, recoveredCapital })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [user, batches, zones, orders, recoveredCapital]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [isDark]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const handleLogin = (loggedInUser: AuthUser) => {
    setUser(loggedInUser);
    setActiveTab("command");
    notify(`Quantum OS ready — Welcome, ${loggedInUser.fullName}`);
  };

  const handleLogout = () => {
    setUser(null);
    setCmdOpen(false);
    notify("Signed out of Pharminvin");
  };

  const handleAddBatch = async (
    newBatchData: Omit<InventoryBatch, "id" | "status">
  ) => {
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBatchData),
    }).catch(() => null);

    const data = res && res.ok ? await res.json() : null;
    const created: InventoryBatch = data?.batch || {
      ...newBatchData,
      id: `inv-${Date.now()}`,
      status: "active",
    };

    setBatches((prev) => [created, ...prev]);
    setHighlightedDrawer(created.drawerCode);
    notify(`Batch ${created.batchId} assigned to 3D Drawer ${created.drawerCode}.`);
  };

  const handleBatchAction = async (
    id: string,
    action: "dispense" | "quarantine" | "restock" | "recall" | "rescue",
    amount = 10
  ) => {
    setBatches((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        if (action === "dispense") {
          const nextQty = Math.max(0, b.quantity - amount);
          return {
            ...b,
            quantity: nextQty,
            status: nextQty === 0 ? "depleted" : b.status,
          };
        }
        if (action === "quarantine") return { ...b, status: "quarantined" };
        if (action === "recall") {
          const nextRecall =
            b.recallStatus === "recalled" ? "verified" : "recalled";
          return {
            ...b,
            recallStatus: nextRecall,
            status: nextRecall === "recalled" ? "quarantined" : "active",
          };
        }
        if (action === "rescue") return { ...b, status: "rescued", quantity: 0 };
        return { ...b, quantity: b.quantity + amount, status: "active" };
      })
    );

    await fetch("/api/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, amount }),
    }).catch(() => null);

    notify(
      action === "recall"
        ? "CDSCO Recall Lock status toggled on GS1 Ledger."
        : action === "dispense"
        ? `Dispensed ${amount} units via FEFO.`
        : action === "quarantine"
        ? "Batch moved to Bio-Quarantine."
        : `Inventory updated.`
    );
  };

  const handleRescueBatch = async (
    batchId: string,
    recoveredAmount: number,
    partnerName: string
  ) => {
    await handleBatchAction(batchId, "rescue");
    setRecoveredCapital((prev) => prev + recoveredAmount);
    notify(
      `Rescued ₹${recoveredAmount.toLocaleString("en-IN")} via ${partnerName}!`
    );
  };

  // Thermal breach directly degrades Molecular Potency % of stored batches
  const handleZoneAction = async (
    zoneId: string,
    action: "breach" | "stabilize"
  ) => {
    const res = await fetch("/api/storage", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ zoneId, action }),
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json();
      if (data.zone) {
        setZones((prev) => prev.map((z) => (z.id === zoneId ? data.zone : z)));
      }
    }

    if (action === "breach") {
      setBatches((prev) =>
        prev.map((b) =>
          b.shelfZoneId === zoneId
            ? { ...b, potencyPercent: Math.max(72.5, Number((b.potencyPercent - 11.4).toFixed(1))) }
            : b
        )
      );
      notify("THERMAL BREACH! MKT Molecular Potency degraded on affected batches.");
    } else {
      notify("Cryo-compressor stabilized. Chamber restored to safe envelope.");
    }
  };

  const handleCreateOrder = async (payload: {
    supplierId: string;
    supplierName: string;
    etaHours: number;
    items: RestockOrderItem[];
  }) => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json();
      setOrders((prev) => [data.order, ...prev]);
      notify(`Smart PO ${data.order.orderCode} dispatched to ${payload.supplierName}.`);
    }
  };

  const handleAdvanceOrder = async (orderId: string) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      notify(`Order ${data.order.orderCode} updated to ${data.order.status}.`);
    }
  };

  const handleLocateIn3D = (drawerCode: string) => {
    setHighlightedDrawer(drawerCode);
    setActiveTab("command");
    notify(`Pick-to-Light LED illuminated on 3D Drawer ${drawerCode}.`);
  };

  const matchedBatches = useMemo(() => {
    if (!cmdQuery.trim()) return batches.slice(0, 4);
    const q = cmdQuery.toLowerCase();
    return batches
      .filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.batchId.toLowerCase().includes(q) ||
          b.drawerCode.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [batches, cmdQuery]);

  if (!user) {
    return (
      <AuthPortal
        onLogin={handleLogin}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />
    );
  }

  const navItems = [
    { id: "command", label: "3D Command Center", icon: LayoutDashboard },
    { id: "inventory", label: "Quantum FEFO & GS1", icon: Package },
    { id: "rescue", label: "B2B Expiry Rescue", icon: Coins },
    { id: "storage", label: "Cold-Chain & MKT", icon: Thermometer },
    { id: "suppliers", label: "Procurement AI", icon: Truck },
    { id: "analytics", label: "Outbreak & Demand AI", icon: BarChart3 },
  ];

  const activeBreachCount = zones.filter((z) => z.status === "breach").length;

  return (
    <div
      className={`min-h-screen w-full relative ${
        isDark ? "spatial-mesh-dark" : "spatial-mesh-light"
      }`}
    >
      <CyberBackground isDark={isDark} variant="workspace" />

      <div className="relative z-10 flex min-h-screen flex-col lg:flex-row">
        {/* Quantum Spatial Glass Sidebar */}
        <aside className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-violet-300/30 dark:border-violet-400/15 bg-white/80 dark:bg-[#070417]/85 backdrop-blur-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <BrandLogo size={40} />
            <div className="fiber-divider my-5" />

            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                      active
                        ? "bg-gradient-to-r from-violet-500 via-cyan-400 to-amber-300 text-slate-950 shadow-md"
                        : "text-slate-600 dark:text-slate-300 hover:bg-violet-500/10"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.id === "storage" && activeBreachCount > 0 && (
                      <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white animate-pulse">
                        {activeBreachCount}
                      </span>
                    )}
                    {item.id === "rescue" && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                          active
                            ? "bg-slate-950/20 text-slate-950"
                            : "bg-amber-500/20 text-amber-400"
                        }`}
                      >
                        NEW
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:block space-y-3 pt-6 border-t border-violet-300/25 dark:border-white/10">
            <div className="rounded-xl border border-violet-400/20 bg-slate-100/80 dark:bg-white/5 p-3.5 text-xs">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-cyan-400">
                  <User className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="truncate">{user.fullName}</div>
                  <div className="text-[10px] uppercase tracking-wider text-cyan-500 font-bold">
                    {user.role === "owner" ? "Chief Pharmacist" : "Inventory Lead"}
                  </div>
                </div>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.facility}
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-emerald-500 dark:text-emerald-400">
                <span className="inline-flex items-center gap-1">
                  <Database className="h-3 w-3" />
                  LIVE ENGINE
                </span>
                <span className="text-slate-400">{clock} IST</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-white/15 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-rose-400 hover:text-rose-400 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Switch Store / Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-cyan-300">
                <Activity className="h-3.5 w-3.5" />
                Pharminvin Autonomous Pharmacy OS
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5 tracking-tight">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setCmdOpen(true)}
                className="glass-card hidden md:inline-flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-500 dark:text-slate-300 hover:border-cyan-400/50"
              >
                <Search className="h-3.5 w-3.5 text-cyan-400" />
                <span>Locate Drawer or Run Command...</span>
                <kbd className="inline-flex items-center gap-0.5 rounded-md border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>

              {activeBreachCount > 0 && (
                <button
                  onClick={() => setActiveTab("storage")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white animate-pulse"
                >
                  <ShieldAlert className="h-4 w-4" />
                  MKT Thermal Alert ({activeBreachCount})
                </button>
              )}

              <button
                onClick={() => setIsDark((d) => !d)}
                className="glass-card flex items-center gap-1.5 px-3 py-2 text-xs font-semibold hover:border-cyan-400/50"
              >
                {isDark ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-300" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-violet-700" />
                    <span className="hidden sm:inline">Quantum</span>
                  </>
                )}
              </button>

              <button
                onClick={handleLogout}
                className="lg:hidden glass-card p-2 text-slate-600 dark:text-slate-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "command" && (
                <CommandCenter
                  batches={batches}
                  zones={zones}
                  orders={orders}
                  recoveredCapital={recoveredCapital}
                  highlightedDrawer={highlightedDrawer}
                  onSelectDrawer={setHighlightedDrawer}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === "inventory" && (
                <InventoryEngine
                  batches={batches}
                  zones={zones}
                  onAddBatch={handleAddBatch}
                  onBatchAction={handleBatchAction}
                  onLocateIn3D={handleLocateIn3D}
                />
              )}

              {activeTab === "rescue" && (
                <ExpiryRescueHub
                  batches={batches}
                  recoveredCapital={recoveredCapital}
                  onRescueBatch={handleRescueBatch}
                />
              )}

              {activeTab === "storage" && (
                <SmartStorageMonitor
                  zones={zones}
                  batches={batches}
                  onZoneAction={handleZoneAction}
                />
              )}

              {activeTab === "suppliers" && (
                <SupplierOptimizer
                  suppliers={suppliers}
                  batches={batches}
                  orders={orders}
                  onCreateOrder={handleCreateOrder}
                  onAdvanceOrder={handleAdvanceOrder}
                />
              )}

              {activeTab === "analytics" && (
                <MarketAnalytics
                  batches={batches}
                  onQuickRestock={(id) => handleBatchAction(id, "restock", 100)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Ctrl+K Command Palette */}
      {cmdOpen && (
        <div
          onClick={() => setCmdOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 backdrop-blur-md pt-20 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card holo-border w-full max-w-xl overflow-hidden"
          >
            <div className="flex items-center gap-3 border-b border-slate-200/80 dark:border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 text-cyan-400" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Locate any medicine drawer, trigger CDSCO recall, or simulate MKT breach..."
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                ESC
              </kbd>
            </div>

            <div className="p-3 space-y-3 max-h-[380px] overflow-y-auto text-xs">
              <div>
                <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Live Judge Demo Triggers
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      setActiveTab("storage");
                      handleZoneAction("zone-cryo-a", "breach");
                      setCmdOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-rose-500 dark:text-rose-300 hover:bg-rose-500/15 transition"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    Simulate Cryo Breach &amp; Potency Drop
                  </button>
                  <button
                    onClick={() => {
                      if (batches[1]) handleBatchAction(batches[1].id, "recall");
                      setActiveTab("inventory");
                      setCmdOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-amber-500 dark:text-amber-300 hover:bg-amber-500/15 transition"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Trigger Instant CDSCO Recall Lock
                  </button>
                </div>
              </div>

              <div>
                <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Instant 3D Pick-to-Light Drawer Lookup
                </div>
                <div className="space-y-1">
                  {matchedBatches.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        handleLocateIn3D(b.drawerCode);
                        setCmdOpen(false);
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-violet-500/15 transition"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {b.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {b.batchId} · Potency {b.potencyPercent}%
                        </div>
                      </div>
                      <span className="rounded-md bg-cyan-500/20 px-2 py-0.5 font-mono font-bold text-cyan-400">
                        LED {b.drawerCode}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-cyan-400/50 bg-[#070417]/95 px-4 py-3 text-xs font-semibold text-cyan-200 shadow-lg backdrop-blur-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
