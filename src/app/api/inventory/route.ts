import { NextResponse } from "next/server";
import { getServerStore } from "@/lib/store";
import { InventoryBatch } from "@/types/pharminvin";

export async function GET() {
  const store = getServerStore();
  return NextResponse.json({ batches: store.inventory, source: "memory" });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Omit<InventoryBatch, "id" | "status">;
    const store = getServerStore();

    const newBatch: InventoryBatch = {
      ...body,
      id: `inv-${Date.now()}`,
      status: "active",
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
      action: "dispense" | "quarantine" | "restock" | "recall" | "rescue";
      amount?: number;
    };
    const store = getServerStore();
    const index = store.inventory.findIndex((item) => item.id === body.id);

    if (index === -1) {
      return NextResponse.json({ error: "Batch not found." }, { status: 404 });
    }

    const current = { ...store.inventory[index] };

    if (body.action === "dispense") {
      if (current.recallStatus === "recalled") {
        return NextResponse.json(
          { error: "CDSCO Recall Lock active — batch cannot be dispensed." },
          { status: 403 }
        );
      }
      const qtyToDispense = Math.max(1, body.amount ?? 10);
      current.quantity = Math.max(0, current.quantity - qtyToDispense);
      if (current.quantity === 0) current.status = "depleted";
    } else if (body.action === "quarantine") {
      current.status = "quarantined";
    } else if (body.action === "restock") {
      current.quantity += Math.max(1, body.amount ?? 50);
      if (current.status === "depleted") current.status = "active";
    } else if (body.action === "recall") {
      current.recallStatus =
        current.recallStatus === "recalled" ? "verified" : "recalled";
      if (current.recallStatus === "recalled") current.status = "quarantined";
      else current.status = "active";
    } else if (body.action === "rescue") {
      current.status = "rescued";
      current.quantity = 0;
    }

    store.inventory[index] = current;
    return NextResponse.json({ batch: current });
  } catch {
    return NextResponse.json(
      { error: "Unable to update batch." },
      { status: 400 }
    );
  }
}
