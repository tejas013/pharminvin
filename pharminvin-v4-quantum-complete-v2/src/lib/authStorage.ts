import { StoredAccount } from "@/types/pharminvin";

export const USERS_STORAGE_KEY = "pharminvin_v4_operators_registry";

export const DEFAULT_ACCOUNTS: StoredAccount[] = [
  {
    id: "op-owner-01",
    email: "admin@pharminvin.ai",
    password: "Quantum@2026",
    fullName: "Rohan Sharma",
    role: "owner",
    storeName: "Pharminvin Flagship Hub — Navi Mumbai",
    drugLicenseNo: "MH-MZ5-2026-4821",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "op-manager-01",
    email: "ops@pharminvin.ai",
    password: "Store@2026",
    fullName: "Ananya Deshmukh",
    role: "manager",
    storeName: "Pharminvin Vashi Sector-17 Store",
    drugLicenseNo: "MH-MZ5-2026-5904",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export function getStoredAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return DEFAULT_ACCOUNTS;
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    const parsed = JSON.parse(raw) as StoredAccount[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ACCOUNTS;
    const merged = [...parsed];
    for (const def of DEFAULT_ACCOUNTS) {
      if (!merged.some((u) => u.email.toLowerCase() === def.email.toLowerCase())) {
        merged.push(def);
      }
    }
    return merged;
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

export function saveStoredAccount(newAccount: StoredAccount): StoredAccount[] {
  const existing = getStoredAccounts();
  const filtered = existing.filter(
    (u) => u.email.toLowerCase() !== newAccount.email.toLowerCase()
  );
  const updated = [newAccount, ...filtered];
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
  }
  return updated;
}
