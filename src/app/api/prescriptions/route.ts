import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    deprecated: true,
    message: "Pharminvin operates exclusively as a Smart Pharmacy Inventory OS.",
  });
}
