import { NextResponse } from "next/server";
import { getServerStore } from "@/lib/store";
import { InventoryBatch } from "@/types/pharminvin";

export async function GET() {
  const store = getServerStore();
  return NextResponse.json({ batches: store.inventory, source: "memory" });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Omit<
      InventoryBatch,
      "id" | "status" | "gs1Hash" | "gs1Verified"
    >;
    const store = getServerStore();

    const newBatch: InventoryBatch = {
      ...body,
      id: `inv-${Date.now()}`,
      status: "active",
      gs1Hash: `GS1-8901${Math.floor(1000 + Math.random() * 9000)}-${Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase()}`,
      gs1Verified: true,
    };

    store.inventory = [newBatch, ...store.inventory];
    return NextResponse.json({ batch: newBatch }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create inventory batch." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id: string;
      action:
        | "dispense_strip"
        | "dispense_loose"
        | "quarantine"
        | "recall_freeze"
        | "verify_gs1"
        | "restock";
      amount?: number;
    };

    const store = getServerStore();
    const idx = store.inventory.findIndex((b) => b.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Batch not found." }, { status: 404 });
    }

    const current = { ...store.inventory[idx] };

    if (body.action === "dispense_strip") {
      const qty = Math.max(1, body.amount ?? 5);
      current.sealedStrips = Math.max(0, current.sealedStrips - qty);
      if (current.sealedStrips === 0 && current.looseTablets === 0) {
        current.status = "depleted";
      }
    } else if (body.action === "dispense_loose") {
      const tabs = Math.max(1, body.amount ?? 2);
      if (current.looseTablets >= tabs) {
        current.looseTablets -= tabs;
      } else if (current.sealedStrips > 0) {
        // Automatically break open 1 sealed strip into loose tablets!
        current.sealedStrips -= 1;
        current.looseTablets = Math.max(
          0,
          current.looseTablets + current.tabletsPerStrip - tabs
        );
      }
    } else if (body.action === "quarantine") {
      current.status = "quarantined";
    } else if (body.action === "recall_freeze") {
      current.status = "recalled";
      current.gs1Verified = false;
    } else if (body.action === "verify_gs1") {
      current.gs1Verified = true;
    } else if (body.action === "restock") {
      current.sealedStrips += Math.max(1, body.amount ?? 80);
      if (current.status === "depleted") current.status = "active";
    }

    store.inventory[idx] = current;
    return NextResponse.json({ batch: current });
  } catch {
    return NextResponse.json(
      { error: "Unable to update batch." },
      { status: 400 }
    );
  }
}
