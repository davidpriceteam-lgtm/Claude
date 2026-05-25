import { NextResponse } from "next/server";
import { geocodeAddress } from "@/lib/geocode";

export async function POST(req: Request) {
  const { address } = (await req.json()) as { address?: string };
  if (!address?.trim()) {
    return NextResponse.json({ error: "Address required" }, { status: 400 });
  }
  try {
    const result = await geocodeAddress(address.trim());
    if (!result) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Geocoder unavailable" }, { status: 502 });
  }
}
