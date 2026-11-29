"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Lock,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import SpatialCard from "./SpatialCard";
import QuantumIllusionBackground from "./QuantumIllusionBackground";
import { getStoredAccounts, saveStoredAccount } from "@/lib/authStorage";
import { AuthUser, OperatorRole, StoredAccount } from "@/types/pharminvin";

interface AuthPortalProps {
  onLogin: (user: AuthUser) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export default function AuthPortal({
  onLogin,
  isDark,
  onToggleTheme,
}: AuthPortalProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [role, setRole] = useState<OperatorRole>("owner");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("admin@pharminvin.ai");
  const [password, setPassword] = useState("Quantum@2026");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [storeName, setStoreName] = useState("");
  const [drugLicenseNo, setDrugLicenseNo] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [savedAccounts, setSavedAccounts] = useState<StoredAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setSavedAccounts(getStoredAccounts());
  }, []);

  const switchMode = (nextMode: "login" | "signup") => {
    setMode(nextMode);
    setError(null);
    setSuccessMsg(null);
    if (nextMode === "signup") {
      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setStoreName("");
      setDrugLicenseNo("");
    } else {
      setEmail("");
      setPassword("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === "signup") {
      if (fullName.trim().length < 2) {
        setError("Please enter the store operator's full name.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      const clientAccounts = getStoredAccounts();
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          role,
          storeName: storeName.trim(),
          drugLicenseNo: drugLicenseNo.trim(),
          clientAccounts,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed.");

      if (mode === "signup" && data.account) {
        const updated = saveStoredAccount(data.account as StoredAccount);
        setSavedAccounts(updated);
        setSuccessMsg(
          `Store Operator ${data.user.fullName} registered! Entering Quantum OS...`
        );
        setTimeout(() => onLogin(data.user as AuthUser), 600);
      } else {
        onLogin(data.user as AuthUser);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoRole: OperatorRole) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "demo", role: demoRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Demo login failed");
      onLogin(data.user as AuthUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen w-full relative overflow-hidden flex items-center justify-center p-4 sm:p-8 ${
        isDark ? "quantum-mesh-dark" : "quantum-mesh-light"
      }`}
    >
      {/* Continuous 3D Optical-Illusion Hyperspace Background */}
      <QuantumIllusionBackground isDark={isDark} intensity="hero" />

      {/* Top Strip */}
      <div className="absolute top-5 inset-x-5 sm:inset-x-8 z-20 flex items-center justify-between">
        <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-white/70 dark:bg-[#09041D]/80 backdrop-blur-xl px-4 py-1.5 text-[11px] font-semibold text-violet-800 dark:text-cyan-200">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          Beyond Retail Pharmacy Apps · 3D Autonomous Store &amp; Supply Chain OS v4.0
        </div>

        <button
          onClick={onToggleTheme}
          className="ml-auto glass-card flex items-center gap-2 px-3.5 py-2 text-xs font-semibold hover:border-cyan-400/50"
        >
          {isDark ? (
            <>
              <Sun className="h-4 w-4 text-amber-300" />
              <span>Prismatic Light</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-violet-700" />
              <span>Quantum Void</span>
            </>
          )}
        </button>
      </div>

      <div className="relative z-10 grid w-full max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 items-center pt-14 sm:pt-6">
        {/* Left Hero Pitch */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 space-y-6"
        >
          <BrandLogo size={54} subtitle="AUTONOMOUS PHARMACY OS v4.0" />

          <h1 className="font-display text-4xl sm:text-5xl xl:text-[54px] font-bold tracking-tight leading-[1.03] text-slate-900 dark:text-white">
            The 3D Spatial Engine Built to{" "}
            <span className="bg-gradient-to-r from-violet-400 via-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">
              Eliminate Pharma Expiry Forever.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-xl">
            Engineered purely for pharmacy operations—uniting a{" "}
            <strong>3D Pick-to-Light Store Drawer Twin</strong>,{" "}
            <strong>B2B Expiry-Rescue Swap Exchange</strong>,{" "}
            <strong>Loose-Strip Margin Arbitrage</strong>, and{" "}
            <strong>CDSCO Schedule H1 &amp; GS1 Counterfeit Defense</strong>.
          </p>

          <div className="fiber-divider max-w-md" />

          <div className="flex flex-wrap gap-2">
            {[
              { icon: Cpu, label: "3D Pick-to-Light Drawers" },
              { icon: RefreshCw, label: "B2B Expiry-Rescue Swap" },
              { icon: Activity, label: "Epidemic Surge Radar" },
            ].map((chip) => {
              const Icon = chip.icon;
              return (
                <span
                  key={chip.label}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300/60 dark:border-violet-400/25 bg-white/80 dark:bg-[#0B0524]/80 px-3 py-1.5 text-[11px] font-semibold text-slate-800 dark:text-cyan-100 backdrop-blur-xl"
                >
                  <Icon className="h-3.5 w-3.5 text-cyan-400" />
                  {chip.label}
                </span>
              );
            })}
          </div>

          {/* 1-Click Instant Operator Entry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <SpatialCard
              onClick={() => !loading && handleDemoLogin("owner")}
              glowColor="rgba(0, 240, 255, 0.32)"
              className="p-4 border-cyan-400/40 group"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-slate-950 shadow-glow-cyan">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-cyan-400 transition-transform group-hover:translate-x-1" />
              </div>
              <div className="mt-3 font-display text-sm font-bold text-slate-900 dark:text-white">
                1-Click Pharmacy Owner Demo
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Launch Flagship Command Center with all 6 spatial modules live.
              </p>
            </SpatialCard>

            <SpatialCard
              onClick={() => !loading && handleDemoLogin("manager")}
              glowColor="rgba(236, 72, 153, 0.32)"
              className="p-4 border-fuchsia-400/40 group"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-500 text-white shadow-glow-magenta">
                  <Building2 className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-fuchsia-400 transition-transform group-hover:translate-x-1" />
              </div>
              <div className="mt-3 font-display text-sm font-bold text-slate-900 dark:text-white">
                1-Click Store Manager Demo
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Inspect 3D Drawer Twin, FEFO queues, IoT cold-chain &amp; swaps.
              </p>
            </SpatialCard>
          </div>
        </motion.div>

        {/* Right Holographic Store Operator Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="lg:col-span-6"
        >
          <div className="glass-card holo-border p-6 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {mode === "login"
                    ? "Operator Command Login"
                    : "Register New Pharmacy Store"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dedicated Pharmacy Store &amp; Warehouse Authentication
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-[11px] font-semibold text-violet-700 dark:text-cyan-300">
                <Sparkles className="h-3 w-3" />
                Quantum v4
              </span>
            </div>

            <div className="grid grid-cols-2 rounded-xl bg-slate-100/90 dark:bg-[#050212]/90 p-1 mb-5 border border-violet-300/40 dark:border-white/10">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "login"
                    ? "bg-white dark:bg-violet-600/40 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                Operator Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "signup"
                    ? "bg-white dark:bg-violet-600/40 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                Register Store
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "signup" && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Operator Role
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "owner", label: "Store Owner" },
                          { id: "manager", label: "Ops Manager" },
                          { id: "pharmacist", label: "Pharmacist" },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setRole(item.id)}
                          className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                            role === item.id
                              ? "border-cyan-400 bg-violet-500/25 text-violet-900 dark:text-cyan-200"
                              : "border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Operator Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Tejas Auti"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050212]/80 px-3.5 py-2.5 text-sm focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Drug License No.
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={drugLicenseNo}
                          onChange={(e) => setDrugLicenseNo(e.target.value)}
                          placeholder="MH-MZ5-2026-881"
                          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050212]/80 px-3.5 py-2.5 pr-9 text-sm focus:border-cyan-400 focus:outline-none"
                        />
                        <BadgeCheck className="absolute right-3 top-3 h-4 w-4 text-cyan-400" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Pharmacy / Store Hub Name
                    </label>
                    <input
                      type="text"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="MedNova Smart Pharmacy — Navi Mumbai"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050212]/80 px-3.5 py-2.5 text-sm focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Operator Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@pharmacy.in"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050212]/80 px-3.5 py-2.5 text-sm focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className={mode === "signup" ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : ""}>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050212]/80 px-3.5 py-2.5 pr-10 text-sm focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-cyan-400"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {mode === "signup" && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050212]/80 px-3.5 py-2.5 pr-9 text-sm focus:border-cyan-400 focus:outline-none"
                      />
                      <Lock className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {successMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-cyan-400 to-fuchsia-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-glow-violet transition hover:brightness-110 disabled:opacity-50"
              >
                {loading
                  ? "Authenticating..."
                  : mode === "login"
                  ? "Enter Quantum Pharmacy OS"
                  : "Register & Launch Store OS"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {mode === "login" && savedAccounts.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-white/10">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Saved Store Operators (Tap to Auto-Fill)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {savedAccounts.slice(0, 4).map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword(acc.password);
                        setError(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/40 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-2.5 py-1 text-[11px] hover:border-cyan-400/60"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                      <span className="font-semibold">{acc.fullName}</span>
                      <span className="text-[10px] uppercase text-slate-400">({acc.role})</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
