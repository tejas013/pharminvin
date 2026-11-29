import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { DEFAULT_ACCOUNTS } from "@/lib/authStorage";
import { AuthUser, StoredAccount, UserRole } from "@/types/pharminvin";

const globalAuthStore = globalThis as unknown as {
  __pharminvinOpsUsers?: StoredAccount[];
};

function getServerAccounts(clientAccounts?: StoredAccount[]): StoredAccount[] {
  if (!globalAuthStore.__pharminvinOpsUsers) {
    globalAuthStore.__pharminvinOpsUsers = [...DEFAULT_ACCOUNTS];
  }
  const merged = new Map<string, StoredAccount>();
  for (const acc of DEFAULT_ACCOUNTS) merged.set(acc.email.toLowerCase(), acc);
  for (const acc of globalAuthStore.__pharminvinOpsUsers) {
    merged.set(acc.email.toLowerCase(), acc);
  }
  if (Array.isArray(clientAccounts)) {
    for (const acc of clientAccounts) {
      if (acc?.email && acc?.password) merged.set(acc.email.toLowerCase(), acc);
    }
  }
  return Array.from(merged.values());
}

function stripPassword(account: StoredAccount): AuthUser {
  return {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
    role: account.role,
    facility: account.facility,
    licenseId: account.licenseId,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      mode: "login" | "signup" | "demo";
      email?: string;
      password?: string;
      fullName?: string;
      role?: UserRole;
      facility?: string;
      licenseId?: string;
      clientAccounts?: StoredAccount[];
    };

    if (body.mode === "demo") {
      const targetRole: UserRole =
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
        { error: "Please enter a valid work email address." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const accounts = getServerAccounts(body.clientAccounts);

    if (body.mode === "signup") {
      const cleanName = (body.fullName || "").trim();
      if (cleanName.length < 2) {
        return NextResponse.json(
          { error: "Please enter the pharmacy operator's full name." },
          { status: 400 }
        );
      }
      if (accounts.some((a) => a.email.toLowerCase() === email)) {
        return NextResponse.json(
          { error: "This email is already registered. Please sign in instead." },
          { status: 409 }
        );
      }

      const selectedRole: UserRole =
        body.role === "manager" ? "manager" : "owner";
      let userId = `ops-${Date.now()}`;

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: cleanName,
              role: selectedRole,
              facility: body.facility || "",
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
        role: selectedRole,
        facility:
          (body.facility || "").trim() || "Pharminvin Smart Pharmacy Hub",
        licenseId:
          (body.licenseId || "").trim() ||
          `DL-MH-${Math.floor(10000 + Math.random() * 89999)}`,
        createdAt: new Date().toISOString(),
      };

      globalAuthStore.__pharminvinOpsUsers = [
        newAccount,
        ...(globalAuthStore.__pharminvinOpsUsers || []),
      ];

      return NextResponse.json(
        { user: stripPassword(newAccount), account: newAccount },
        { status: 201 }
      );
    }

    const matched = accounts.find((a) => a.email.toLowerCase() === email);
    if (!matched) {
      return NextResponse.json(
        {
          error:
            "Account not found. Switch to 'Register Store' to onboard your pharmacy.",
        },
        { status: 401 }
      );
    }
    if (matched.password !== password) {
      return NextResponse.json(
        { error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    return NextResponse.json({ user: stripPassword(matched) });
  } catch {
    return NextResponse.json(
      { error: "Authentication service error." },
      { status: 500 }
    );
  }
}
