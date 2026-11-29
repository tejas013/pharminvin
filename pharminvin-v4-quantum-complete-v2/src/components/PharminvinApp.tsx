"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRightLeft,
  BarChart3,
  Command,
  Database,
  Flame,
  LayoutDashboard,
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
  ExpirySwapOffer,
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
  getInitialSwapOffers,
} from "@/lib/seedData";
import BrandLogo from "./BrandLogo";
import AuthPortal from "./AuthPortal";
import QuantumIllusionBackground from "./QuantumIllusionBackground";
import CommandCenter from "./CommandCenter";
import InventoryEngine from "./InventoryEngine";
import ExpirySwapMarketplace from "./ExpirySwapMarketplace";
import SmartStorageMonitor from "./SmartStorageMonitor";
import SupplierOptimizer from "./SupplierOptimizer";
import MarketAnalytics from "./MarketAnalytics";

const LS_KEY = "pharminvin_quantum_v4_state";

export default function PharminvinApp() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState("command");
  const [highlightedBatchId, setHighlightedBatchId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [clock, setClock] = useState("");

  const [batches, setBatches] = useState<InventoryBatch[]>(getInitialInventory);
  const [zones, setZones] = useState<StorageZone[]>(getInitialStorageZones);
  const [suppliers, setSuppliers] = useState<Supplier[]>(getInitialSuppliers);
  const [orders, setOrders] = useState<RestockOrder[]>(getInitialOrders);
  const [swaps, setSwaps] = useState<ExpirySwapOffer[]>(getInitialSwapOffers);

  useEffect(() => {
    const updateClock = () =>
      setClock(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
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
        if (parsed.swaps) setSwaps(parsed.swaps);
      }
    } catch {
      // Ignore parse errors
    }

    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => {
        if (d?.suppliers?.length) setSuppliers(d.suppliers);
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        LS_KEY,
        JSON.stringify({ user, batches, zones, orders, swaps })
      );
    } catch {
      // Ignore quota errors
    }
  }, [user, batches, zones, orders, swaps]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [isDark]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleLogin = (loggedInUser: AuthUser) => {
    setUser(loggedInUser);
    setActiveTab("command");
    notify(`Quantum OS active for ${loggedInUser.fullName}`);
  };

  const handleLogout = () => {
    setUser(null);
    setCmdOpen(false);
    notify("Signed out of Pharminvin");
  };

  const handleAddBatch = async (
    newBatchData: Omit<InventoryBatch, "id" | "status" | "gs1Hash" | "gs1Verified">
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
      gs1Hash: `GS1-8901${Math.floor(1000 + Math.random() * 9000)}-NEW`,
      gs1Verified: true,
    };

    setBatches((prev) => [created, ...prev]);
    notify(`Assigned ${created.name} to 3D Drawer ${created.drawerCode}`);
  };

  const handleBatchAction = async (
    id: string,
    action:
      | "dispense_strip"
      | "dispense_loose"
      | "quarantine"
      | "recall_freeze"
      | "verify_gs1"
      | "restock",
    amount = 5
  ) => {
    setBatches((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        if (action === "dispense_strip") {
          const next = Math.max(0, b.sealedStrips - amount);
          return {
            ...b,
            sealedStrips: next,
            status: next === 0 && b.looseTablets === 0 ? "depleted" : b.status,
          };
        }
        if (action === "dispense_loose") {
          if (b.looseTablets >= amount) {
            return { ...b, looseTablets: b.looseTablets - amount };
          }
          if (b.sealedStrips > 0) {
            return {
              ...b,
              sealedStrips: b.sealedStrips - 1,
              looseTablets: Math.max(0, b.looseTablets + b.tabletsPerStrip - amount),
            };
          }
          return b;
        }
        if (action === "quarantine") return { ...b, status: "quarantined" };
        if (action === "recall_freeze")
          return { ...b, status: "recalled", gs1Verified: false };
        if (action === "verify_gs1") return { ...b, gs1Verified: true };
        return {
          ...b,
          sealedStrips: b.sealedStrips + amount,
          status: "active",
        };
      })
    );

    await fetch("/api/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, amount }),
    }).catch(() => null);

    const messages: Record<typeof action, string> = {
      dispense_strip: `Dispensed ${amount} sealed strips via FEFO queue.`,
      dispense_loose: `Dispensed ${amount} loose tablets (cut-strip ledger updated).`,
      quarantine: "Expired batch locked in Bio-Quarantine.",
      recall_freeze: "CDSCO RECALL KILL-SWITCH ENGAGED: Drawer bin frozen!",
      verify_gs1: "GS1 Manufacturer QR Signature authenticated.",
      restock: `Restocked +${amount} sealed strips.`,
    };
    notify(messages[action]);
  };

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
    } else {
      setZones((prev) =>
        prev.map((z) => {
          if (z.id !== zoneId) return z;
          const nowLabel = new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          });
          if (action === "breach") {
            const spiked = Number((z.maxTemp + 5.8).toFixed(1));
            return {
              ...z,
              currentTemp: spiked,
              humidity: Math.min(89, z.maxHumidity + 19),
              status: "breach",
              breachReason: "Thermal excursion detected. Compressor relay anomaly.",
              telemetry: [
                ...z.telemetry.slice(-8),
                { time: nowLabel, temp: spiked, humidity: z.maxHumidity + 19 },
              ],
            };
          }
          const nom = Number(((z.minTemp + z.maxTemp) / 2).toFixed(1));
          return {
            ...z,
            currentTemp: nom,
            humidity: z.maxHumidity - 12,
            status: "optimal",
            breachReason: undefined,
            telemetry: [
              ...z.telemetry.slice(-8),
              { time: nowLabel, temp: nom, humidity: z.maxHumidity - 12 },
            ],
          };
        })
      );
    }

    notify(
      action === "breach"
        ? "ALERT: Thermal excursion active! 3D drawer LEDs flashing red."
        : "Cold-chain vault restored to WHO GDP stability range."
    );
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
      notify(`Smart PO ${data.order.orderCode} sent to ${payload.supplierName}.`);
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
      notify(`PO ${data.order.orderCode} updated to: ${data.order.status}`);
    }
  };

  const handleAdvanceSwap = async (swapId: string) => {
    setSwaps((prev) =>
      prev.map((s) => {
        if (s.id !== swapId) return s;
        if (s.status === "Matched") return { ...s, status: "Swap Dispatched" };
        return { ...s, status: "Value Recovered" };
      })
    );

    await fetch("/api/swap", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ swapId }),
    }).catch(() => null);

    notify("B2B Expiry-Rescue Swap updated! Value protected from write-off.");
  };

  const handleLocateIn3D = (batchId: string) => {
    setHighlightedBatchId(batchId);
    setActiveTab("command");
    notify("Pick-to-Light LED activated on 3D Store Drawer Twin!");
  };

  const matchedBatches = useMemo(() => {
    if (!cmdQuery.trim()) return batches.slice(0, 4);
    const q = cmdQuery.toLowerCase();
    return batches
      .filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.drawerCode.toLowerCase().includes(q) ||
          b.saltComposition.toLowerCase().includes(q)
      )
      .slice(0, 5);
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

  // Pure Pharmacy Store Operations Navigation
  const navItems = [
    { id: "command", label: "3D Command & Drawers", icon: LayoutDashboard },
    { id: "inventory", label: "FEFO, Loose & GS1", icon: Package },
    { id: "swap", label: "Expiry-Rescue Swap", icon: ArrowRightLeft },
    { id: "storage", label: "Cold-Chain IoT", icon: Thermometer },
    { id: "suppliers", label: "Procurement AI", icon: Truck },
    { id: "analytics", label: "Epidemic & Demand AI", icon: BarChart3 },
  ];

  const activeBreachCount = zones.filter((z) => z.status === "breach").length;

  return (
    <div
      className={`min-h-screen w-full relative ${
        isDark ? "quantum-mesh-dark" : "quantum-mesh-light"
      }`}
    >
      {/* Continuous Moving 3D Optical-Illusion Background */}
      <QuantumIllusionBackground isDark={isDark} intensity="workspace" />

      <div className="relative z-10 flex min-h-screen flex-col lg:flex-row">
        {/* Quantum Spatial Glass Sidebar (Strictly valid /85 opacity) */}
        <aside className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-violet-200/80 dark:border-violet-400/15 bg-white/80 dark:bg-[#060215]/85 backdrop-blur-2xl p-4 sm:p-5 flex flex-col justify-between">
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
                    className={`relative flex shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                      active
                        ? "bg-gradient-to-r from-violet-500 via-cyan-400 to-fuchsia-500 text-slate-950 shadow-glow-violet"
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
                    {item.id === "swap" && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                          active
                            ? "bg-slate-950/20 text-slate-950"
                            : "bg-fuchsia-500/20 text-fuchsia-400"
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

          <div className="hidden lg:block space-y-3 pt-6 border-t border-violet-200/80 dark:border-violet-400/15">
            <div className="rounded-xl border border-violet-200/70 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 p-3.5 text-xs">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-cyan-400">
                  <User className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="truncate">{user.fullName}</div>
                  <div className="text-[10px] uppercase tracking-wider text-cyan-500 font-bold">
                    {user.role} · {user.drugLicenseNo}
                  </div>
                </div>
              </div>
              <div className="mt-1.5 text-[11px] text-slate-400 truncate">
                {user.storeName}
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-emerald-500">
                <span className="inline-flex items-center gap-1">
                  <Database className="h-3 w-3" /> QUANTUM SYNC
                </span>
                <span className="text-slate-400">{clock} IST</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-white/15 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:border-rose-400 hover:text-rose-400 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Switch Operator / Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-cyan-400">
                <Activity className="h-3.5 w-3.5" />
                Pharminvin Quantum Pharmacy Operations OS
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5 tracking-tight">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setCmdOpen(true)}
                className="glass-card hidden md:inline-flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-500 dark:text-slate-300 hover:border-cyan-400/60"
              >
                <Search className="h-3.5 w-3.5 text-cyan-400" />
                <span>Locate 3D Drawer Bin or Salt...</span>
                <kbd className="inline-flex items-center gap-0.5 rounded-md border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>

              {activeBreachCount > 0 && (
                <button
                  onClick={() => setActiveTab("storage")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white animate-pulse shadow-glow-crimson"
                >
                  <ShieldAlert className="h-4 w-4" />
                  Cold-Chain Alert ({activeBreachCount})
                </button>
              )}

              <button
                onClick={() => setIsDark((d) => !d)}
                className="glass-card flex items-center gap-1.5 px-3 py-2 text-xs font-bold hover:border-cyan-400/60"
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
                  swaps={swaps}
                  highlightedBatchId={highlightedBatchId}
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

              {activeTab === "swap" && (
                <ExpirySwapMarketplace
                  swaps={swaps}
                  onAdvanceSwap={handleAdvanceSwap}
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

      {/* Ctrl+K Spatial Command Palette */}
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
                placeholder="Search any medicine, salt, or 3D Drawer Bin (e.g. R2-S1-D01)..."
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                ESC
              </kbd>
            </div>

            <div className="p-3 space-y-3 max-h-[380px] overflow-y-auto text-xs">
              <div>
                <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Instant Simulations
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      setActiveTab("storage");
                      handleZoneAction("zone-cryo-a", "breach");
                      setCmdOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-rose-500 dark:text-rose-300 hover:bg-rose-500/15"
                  >
                    <Flame className="h-3.5 w-3.5" /> Simulate Cryo-Vault Breach
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("swap");
                      setCmdOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-fuchsia-500 dark:text-fuchsia-300 hover:bg-fuchsia-500/15"
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" /> Open B2B Expiry Swap
                  </button>
                </div>
              </div>

              <div>
                <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Light Up Exact 3D Drawer Bin
                </div>
                <div className="space-y-1">
                  {matchedBatches.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        handleLocateIn3D(b.id);
                        setCmdOpen(false);
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-violet-500/15"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {b.name}
                        </div>
                        <div className="text-[11px] font-mono text-cyan-500">
                          Bin {b.drawerCode} · {b.saltComposition}
                        </div>
                      </div>
                      <span className="font-bold text-violet-400">
                        {b.sealedStrips} strips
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
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-cyan-400/50 bg-[#08031A]/95 px-4 py-3 text-xs font-bold text-cyan-200 shadow-glow-cyan backdrop-blur-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
