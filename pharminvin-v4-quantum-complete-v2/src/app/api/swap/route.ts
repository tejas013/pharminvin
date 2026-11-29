import { NextResponse } from "next/server";
import { getServerStore } from "@/lib/store";

export async function GET() {
  const store = getServerStore();
  return NextResponse.json({ swaps: store.swaps });
}

export async function PATCH(request: Request) {
  try {
    const { swapId } = (await request.json()) as { swapId: string };
    const store = getServerStore();
    const idx = store.swaps.findIndex((s) => s.id === swapId);
    if (idx === -1) {
      return NextResponse.json({ error: "Swap offer not found." }, { status: 404 });
    }

    const offer = { ...store.swaps[idx] };
    if (offer.status === "Matched") offer.status = "Swap Dispatched";
    else if (offer.status === "Swap Dispatched") offer.status = "Value Recovered";

    store.swaps[idx] = offer;
    return NextResponse.json({ swap: offer });
  } catch {
    return NextResponse.json(
      { error: "Unable to process expiry swap." },
      { status: 400 }
    );
  }
}
