import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { DEFAULT_ACCOUNTS } from "@/lib/authStorage";
import { AuthUser, StoredAccount, UserRole } from "@/types/pharminvin";

const globalAuthStore = globalThis as unknown as {
  __pharminvinOperators?: StoredAccount[];
};

function getServerAccounts(clientAccounts?: StoredAccount[]): StoredAccount[] {
  if (!globalAuthStore.__pharminvinOperators) {
    globalAuthStore.__pharminvinOperators = [...DEFAULT_ACCOUNTS];
  }

  const mergedMap = new Map<string, StoredAccount>();
  for (const acc of DEFAULT_ACCOUNTS) {
    mergedMap.set(acc.email.toLowerCase(), acc);
  }
  for (const acc of globalAuthStore.__pharminvinOperators) {
    mergedMap.set(acc.email.toLowerCase(), acc);
  }
  if (Array.isArray(clientAccounts)) {
    for (const acc of clientAccounts) {
      if (acc?.email && acc?.password) {
        mergedMap.set(acc.email.toLowerCase(), acc);
      }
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

    const { mode } = body;

    if (mode === "demo") {
      const selectedRole: UserRole =
        body.role === "manager" ? "manager" : "owner";
      const demoAccount =
        DEFAULT_ACCOUNTS.find((a) => a.role === selectedRole) ||
        DEFAULT_ACCOUNTS[0];

      return NextResponse.json({
        user: stripPassword(demoAccount),
        backend: isSupabaseConfigured ? "supabase-ready" : "local-registry",
      });
    }

    const normalizedEmail = (body.email || "").trim().toLowerCase();
    const password = (body.password || "").trim();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid work email address." },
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

    if (mode === "signup") {
      const cleanName = (body.fullName || "").trim();
      if (cleanName.length < 2) {
        return NextResponse.json(
          { error: "Please enter operator full name." },
          { status: 400 }
        );
      }

      const existing = accounts.find(
        (a) => a.email.toLowerCase() === normalizedEmail
      );
      if (existing) {
        return NextResponse.json(
          { error: "This email is already registered. Switch to Sign In." },
          { status: 409 }
        );
      }

      const selectedRole: UserRole =
        body.role === "manager" ? "manager" : "owner";
      let userId = `op-${Date.now()}`;

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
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
        email: normalizedEmail,
        password,
        fullName: cleanName,
        role: selectedRole,
        facility:
          (body.facility || "").trim() || "Pharminvin Smart Store — Navi Mumbai",
        licenseId:
          (body.licenseId || "").trim() ||
          `CDSCO-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
      };

      globalAuthStore.__pharminvinOperators = [
        newAccount,
        ...(globalAuthStore.__pharminvinOperators || []),
      ];

      return NextResponse.json(
        { user: stripPassword(newAccount), account: newAccount },
        { status: 201 }
      );
    }

    const matched = accounts.find(
      (a) => a.email.toLowerCase() === normalizedEmail
    );

    if (!matched) {
      return NextResponse.json(
        { error: "Account not found. Click 'Register Store' to create one." },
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
