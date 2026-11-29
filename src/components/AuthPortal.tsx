"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  ArrowRightLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import SpatialCard from "./SpatialCard";
import CyberBackground from "./CyberBackground";
import { getStoredAccounts, saveStoredAccount } from "@/lib/authStorage";
import { AuthUser, StoredAccount, UserRole } from "@/types/pharminvin";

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
  const [role, setRole] = useState<UserRole>("owner");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("owner@pharminvin.ai");
  const [password, setPassword] = useState("Pharminvin@2026");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [facility, setFacility] = useState("");
  const [licenseId, setLicenseId] = useState("");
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
      setFacility("");
      setLicenseId("");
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
        setError("Please enter your full name.");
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
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          role,
          facility: facility.trim(),
          licenseId: licenseId.trim(),
          clientAccounts: getStoredAccounts(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed.");

      if (mode === "signup" && data.account) {
        setSavedAccounts(saveStoredAccount(data.account as StoredAccount));
        setSuccessMsg(`Store onboarded for ${data.user.fullName}! Launching OS...`);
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

  const handleDemoLogin = async (demoRole: UserRole) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "demo", role: demoRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Demo launch failed");
      onLogin(data.user as AuthUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo launch failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen w-full relative overflow-hidden flex items-center justify-center p-4 sm:p-8 ${
        isDark ? "spatial-mesh-dark" : "spatial-mesh-light"
      }`}
    >
      <CyberBackground isDark={isDark} variant="hero" />

      <div className="absolute top-5 inset-x-5 sm:inset-x-8 z-20 flex items-center justify-between">
        <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-white/70 dark:bg-[#0B061E]/75 backdrop-blur-xl px-4 py-1.5 text-[11px] font-semibold text-violet-900 dark:text-fuchsia-200">
          <span className="h-2 w-2 rounded-full bg-fuchsia-400 animate-pulse" />
          AUTONOMOUS PHARMACY INVENTORY OS · QUANTUM EDITION v4.0
        </div>

        <button
          onClick={onToggleTheme}
          className="ml-auto glass-card flex items-center gap-2 px-3.5 py-2 text-xs font-semibold hover:border-fuchsia-400/50"
        >
          {isDark ? (
            <>
              <Sun className="h-4 w-4 text-amber-300" />
              <span>Daylight Mode</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-violet-700" />
              <span>Quantum Dark</span>
            </>
          )}
        </button>
      </div>

      <div className="relative z-10 grid w-full max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 items-center pt-14 sm:pt-6">
        {/* Left Hero */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 space-y-6"
        >
          <BrandLogo size={54} subtitle="NEXT-GEN PHARMACY COMMAND OS" />

          <h1 className="font-display text-4xl sm:text-5xl xl:text-[54px] font-bold tracking-tight leading-[1.03] text-slate-900 dark:text-white">
            Beyond Drawer Tracking.{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">
              Zero-Waste Profit Protection.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-xl">
            Built exclusively for smart pharmacies: interactive{" "}
            <strong>3D Pick-to-Light Smart Shelves</strong>,{" "}
            <strong>Inter-Pharmacy Near-Expiry B2B Cash Swaps</strong>,{" "}
            <strong>GS1 Counterfeit &amp; CDSCO Recall Lock</strong>, and live
            IoT cryo-vault telemetry.
          </p>

          <div className="fiber-divider max-w-md" />

          <div className="flex flex-wrap gap-2">
            {[
              { icon: Lightbulb, label: "3D Smart-Shelf Pick-to-Light" },
              { icon: ArrowRightLeft, label: "B2B Expiry Cash Swap" },
              { icon: ShieldCheck, label: "GS1 & CDSCO Recall Shield" },
            ].map((chip) => {
              const Icon = chip.icon;
              return (
                <span
                  key={chip.label}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300/60 dark:border-white/15 bg-white/75 dark:bg-[#0D0724]/80 px-3 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-fuchsia-100 backdrop-blur-xl"
                >
                  <Icon className="h-3.5 w-3.5 text-fuchsia-400" />
                  {chip.label}
                </span>
              );
            })}
          </div>

          {/* 1-Click Instant Pharmacy Demo Launch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <SpatialCard
              onClick={() => !loading && handleDemoLogin("owner")}
              glowColor="rgba(236, 72, 153, 0.34)"
              className="p-4 border-fuchsia-500/40 group"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-fuchsia-400 transition-transform group-hover:translate-x-1" />
              </div>
              <div className="mt-3.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                1-Click Chief Pharmacist / Owner
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Full command access to 3D Shelves, B2B Swaps, Recall Shield &amp;
                AI Analytics.
              </p>
            </SpatialCard>

            <SpatialCard
              onClick={() => !loading && handleDemoLogin("manager")}
              glowColor="rgba(34, 211, 238, 0.32)"
              className="p-4 border-cyan-500/35 group"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 text-slate-950">
                  <Sparkles className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-cyan-400 transition-transform group-hover:translate-x-1" />
              </div>
              <div className="mt-3.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                1-Click Inventory Operations
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Live counter pick-to-light drawer dispatch, FEFO queue &amp;
                cold-chain vaults.
              </p>
            </SpatialCard>
          </div>
        </motion.div>

        {/* Right Holographic Store Auth Monolith */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="lg:col-span-6"
        >
          <div className="glass-card holo-border p-6 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {mode === "login"
                    ? "Pharmacy Operator Sign In"
                    : "Register New Pharmacy Hub"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dedicated B2B Store &amp; Cold-Chain Vault Access
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-1 text-[11px] font-semibold text-fuchsia-700 dark:text-fuchsia-200">
                <Sparkles className="h-3 w-3" />
                Quantum OS
              </span>
            </div>

            <div className="grid grid-cols-2 rounded-xl bg-slate-100/90 dark:bg-[#070314]/85 p-1 mb-5 border border-slate-200/70 dark:border-white/10">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "login"
                    ? "bg-white dark:bg-violet-950/90 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "signup"
                    ? "bg-white dark:bg-violet-950/90 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                Register Store
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "signup" && (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: "owner", label: "Pharmacy Owner" },
                        { id: "manager", label: "Inventory Manager" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRole(item.id)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                          role === item.id
                            ? "border-fuchsia-400 bg-fuchsia-500/15 text-violet-800 dark:text-fuchsia-200"
                            : "border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Operator Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Tejas Auti"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#070414]/80 px-3.5 py-2.5 text-sm focus:border-fuchsia-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Drug License No. (DL)
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={licenseId}
                          onChange={(e) => setLicenseId(e.target.value)}
                          placeholder="DL-MH-MZ1-2026"
                          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#070414]/80 px-3.5 py-2.5 pr-9 text-sm focus:border-fuchsia-400 focus:outline-none"
                        />
                        <BadgeCheck className="absolute right-3 top-3 h-4 w-4 text-fuchsia-400" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Pharmacy / Store Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={facility}
                        onChange={(e) => setFacility(e.target.value)}
                        placeholder="Pharminvin Central — Navi Mumbai"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#070414]/80 px-3.5 py-2.5 pr-9 text-sm focus:border-fuchsia-400 focus:outline-none"
                      />
                      <Building2 className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@pharmacy.in"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#070414]/80 px-3.5 py-2.5 text-sm focus:border-fuchsia-400 focus:outline-none"
                />
              </div>

              <div className={mode === "signup" ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : ""}>
                <div>
                  <label className="block text-xs font-medium mb-1">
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
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#070414]/80 px-3.5 py-2.5 pr-10 text-sm focus:border-fuchsia-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-fuchsia-400"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {mode === "signup" && (
                  <div>
                    <label className="block text-xs font-medium mb-1">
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
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#070414]/80 px-3.5 py-2.5 pr-9 text-sm focus:border-fuchsia-400 focus:outline-none"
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 px-4 py-3 text-sm font-bold text-white shadow-[0_0_32px_-6px_rgba(236,72,153,0.65)] transition hover:brightness-110 disabled:opacity-50"
              >
                {loading
                  ? "Connecting..."
                  : mode === "login"
                  ? "Sign In & Launch Command OS"
                  : "Register Pharmacy & Enter OS"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {mode === "login" && savedAccounts.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-white/10">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Registered Store Accounts (Tap to Auto-Fill)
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
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-300 hover:border-fuchsia-400/60"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-400" />
                      <span className="font-semibold">{acc.fullName}</span>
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
