import { NextRequest, NextResponse } from "next/server";
import { geocodeAddress } from "@/lib/geocode";

export async function POST(req: NextRequest) {
  const { address } = await req.json();
  if (!address) return NextResponse.json({ error: "Address required" }, { status: 400 });
  const coords = await geocodeAddress(address);
  if (!coords) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(coords);
}
