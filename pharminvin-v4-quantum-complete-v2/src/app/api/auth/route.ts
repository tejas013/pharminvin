import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { DEFAULT_ACCOUNTS } from "@/lib/authStorage";
import { AuthUser, OperatorRole, StoredAccount } from "@/types/pharminvin";

const globalAuthStore = globalThis as unknown as {
  __pharminvinV4Users?: StoredAccount[];
};

function getServerAccounts(clientAccounts?: StoredAccount[]): StoredAccount[] {
  if (!globalAuthStore.__pharminvinV4Users) {
    globalAuthStore.__pharminvinV4Users = [...DEFAULT_ACCOUNTS];
  }
  const mergedMap = new Map<string, StoredAccount>();
  for (const acc of DEFAULT_ACCOUNTS) mergedMap.set(acc.email.toLowerCase(), acc);
  for (const acc of globalAuthStore.__pharminvinV4Users)
    mergedMap.set(acc.email.toLowerCase(), acc);
  if (Array.isArray(clientAccounts)) {
    for (const acc of clientAccounts) {
      if (acc?.email && acc?.password) mergedMap.set(acc.email.toLowerCase(), acc);
    }
  }
  return Array.from(mergedMap.values());
}

function stripPassword(account: StoredAccount): AuthUser {
  return {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
    role: account.role,
    storeName: account.storeName,
    drugLicenseNo: account.drugLicenseNo,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      mode: "login" | "signup" | "demo";
      email?: string;
      password?: string;
      fullName?: string;
      role?: OperatorRole;
      storeName?: string;
      drugLicenseNo?: string;
      clientAccounts?: StoredAccount[];
    };

    if (body.mode === "demo") {
      const targetRole: OperatorRole =
        body.role === "manager" ? "manager" : "owner";
      const demo =
        DEFAULT_ACCOUNTS.find((a) => a.role === targetRole) ||
        DEFAULT_ACCOUNTS[0];
      return NextResponse.json({
        user: stripPassword(demo),
        backend: isSupabaseConfigured ? "supabase-ready" : "local-registry",
      });
    }

    const email = (body.email || "").trim().toLowerCase();
    const password = (body.password || "").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid operator email address." },
        { status: 400 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const accounts = getServerAccounts(body.clientAccounts);

    if (body.mode === "signup") {
      const cleanName = (body.fullName || "").trim();
      if (cleanName.length < 2) {
        return NextResponse.json(
          { error: "Please enter your full name." },
          { status: 400 }
        );
      }

      if (accounts.some((a) => a.email.toLowerCase() === email)) {
        return NextResponse.json(
          { error: "An operator account with this email already exists. Sign in instead." },
          { status: 409 }
        );
      }

      const role: OperatorRole =
        body.role === "owner" || body.role === "manager" ? body.role : "pharmacist";

      let userId = `op-${Date.now()}`;
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: cleanName,
              role,
              store_name: body.storeName || "Pharminvin Smart Store",
              drug_license_no: body.drugLicenseNo || "",
            },
          },
        });
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        if (data.user?.id) userId = data.user.id;
      }

      const newAccount: StoredAccount = {
        id: userId,
        email,
        password,
        fullName: cleanName,
        role,
        storeName:
          (body.storeName || "").trim() || "Pharminvin Smart Store Hub",
        drugLicenseNo:
          (body.drugLicenseNo || "").trim() ||
          `DL-MH-${Math.floor(10000 + Math.random() * 89999)}`,
        createdAt: new Date().toISOString(),
      };

      globalAuthStore.__pharminvinV4Users = [
        newAccount,
        ...(globalAuthStore.__pharminvinV4Users || []),
      ];

      return NextResponse.json(
        { user: stripPassword(newAccount), account: newAccount },
        { status: 201 }
      );
    }

    // Login Flow
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (!error && data.user) {
        const meta = data.user.user_metadata || {};
        return NextResponse.json({
          user: {
            id: data.user.id,
            email: data.user.email || email,
            fullName: meta.full_name || email.split("@")[0],
            role: (meta.role as OperatorRole) || "owner",
            storeName: meta.store_name || "Pharminvin Cloud Store",
            drugLicenseNo: meta.drug_license_no || "DL-CLOUD-2026",
          },
        });
      }
    }

    const found = accounts.find((a) => a.email.toLowerCase() === email);
    if (!found) {
      return NextResponse.json(
        { error: "Operator account not found. Switch to Register Store to create one." },
        { status: 401 }
      );
    }
    if (found.password !== password) {
      return NextResponse.json(
        { error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    return NextResponse.json({ user: stripPassword(found) });
  } catch {
    return NextResponse.json(
      { error: "Authentication service error." },
      { status: 500 }
    );
  }
}
