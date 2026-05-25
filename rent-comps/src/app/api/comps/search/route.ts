import { NextResponse } from "next/server";
import { findApartmentCandidates } from "@/lib/overpass";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    lat?: number;
    lng?: number;
    radiusMiles?: number;
  };
  const { lat, lng, radiusMiles = 5 } = body;
  if (typeof lat !== "number" || typeof lng !== "number") {
    return NextResponse.json(
      { error: "lat and lng (numbers) required" },
      { status: 400 },
    );
  }
  try {
    const candidates = await findApartmentCandidates({ lat, lng }, radiusMiles);
    return NextResponse.json({ candidates });
  } catch {
    return NextResponse.json(
      { error: "Comp search failed" },
      { status: 502 },
    );
  }
}
