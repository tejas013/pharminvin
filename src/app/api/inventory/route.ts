import { NextResponse } from "next/server";
import { getServerStore } from "@/lib/store";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { InventoryBatch } from "@/types/pharminvin";

export async function GET() {
  const store = getServerStore();
  return NextResponse.json({ batches: store.inventory, source: "memory" });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<InventoryBatch>;
    const store = getServerStore();

    const newBatch: InventoryBatch = {
      id: `inv-${Date.now()}`,
      batchId: body.batchId || `PHV-${Math.floor(1000 + Math.random() * 9000)}`,
      name: body.name || "Unnamed Batch",
      genericName: body.genericName || "Standard Compound",
      saltGroup: body.saltGroup || "GENERIC-GROUP",
      manufacturer: body.manufacturer || "Cipla Ltd.",
      category: body.category || "Antibiotics",
      manufactureDate:
        body.manufactureDate || new Date().toISOString().split("T")[0],
      expiryDate:
        body.expiryDate ||
        new Date(Date.now() + 180 * 86400000).toISOString().split("T")[0],
      quantity: Number(body.quantity) || 100,
      reorderPoint: Number(body.reorderPoint) || 80,
      unitPrice: Number(body.unitPrice) || 200,
      marginPercent: Number(body.marginPercent) || 26,
      shelfZoneId: body.shelfZoneId || "zone-ambient-c",
      shelfZoneLabel: body.shelfZoneLabel || "Controlled Ambient C [15°C–25°C]",
      drawerCode: body.drawerCode || "A1-D04",
      rackBay: body.rackBay || "Rack Alpha (Fast)",
      gs1Hash:
        body.gs1Hash ||
        `0x${Math.floor(1000 + Math.random() * 9000)}...F2A1 (GS1-128)`,
      cdscoStatus: body.cdscoStatus || "verified",
      status: "active",
      velocity: body.velocity || "fast",
    };

    store.inventory = [newBatch, ...store.inventory];

    if (isSupabaseConfigured && supabase) {
      await supabase.from("inventory_batches").insert({
        id: newBatch.id,
        batch_id: newBatch.batchId,
        name: newBatch.name,
        generic_name: newBatch.genericName,
        manufacturer: newBatch.manufacturer,
        category: newBatch.category,
        manufacture_date: newBatch.manufactureDate,
        expiry_date: newBatch.expiryDate,
        quantity: newBatch.quantity,
        reorder_point: newBatch.reorderPoint,
        unit_price: newBatch.unitPrice,
        shelf_zone_id: newBatch.shelfZoneId,
        shelf_zone_label: newBatch.shelfZoneLabel,
        status: newBatch.status,
        velocity: newBatch.velocity,
      });
    }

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
      action: "dispense" | "quarantine" | "restock" | "swap";
      amount?: number;
    };
    const store = getServerStore();
    const index = store.inventory.findIndex((item) => item.id === body.id);

    if (index === -1) {
      return NextResponse.json({ error: "Batch not found." }, { status: 404 });
    }

    const current = { ...store.inventory[index] };

    if (body.action === "dispense") {
      const qtyToDispense = Math.max(1, body.amount ?? 10);
      current.quantity = Math.max(0, current.quantity - qtyToDispense);
      if (current.quantity === 0) current.status = "depleted";
    } else if (body.action === "quarantine") {
      current.status = "quarantined";
    } else if (body.action === "swap") {
      const qtySwapped = Math.max(1, body.amount ?? current.quantity);
      current.quantity = Math.max(0, current.quantity - qtySwapped);
      if (current.quantity === 0) current.status = "swapped";
    } else if (body.action === "restock") {
      current.quantity += Math.max(1, body.amount ?? 50);
      if (current.status === "depleted") current.status = "active";
    }

    store.inventory[index] = current;

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from("inventory_batches")
        .update({ quantity: current.quantity, status: current.status })
        .eq("id", current.id);
    }

    return NextResponse.json({ batch: current });
  } catch {
    return NextResponse.json(
      { error: "Unable to update batch." },
      { status: 400 }
    );
  }
}
