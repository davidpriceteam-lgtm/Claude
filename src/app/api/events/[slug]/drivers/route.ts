import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { haversineKm } from "@/lib/distance";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat") ? parseFloat(searchParams.get("lat")!) : null;
  const lng = searchParams.get("lng") ? parseFloat(searchParams.get("lng")!) : null;

  const event = await prisma.event.findUnique({ where: { slug } });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const drivers = await prisma.driver.findMany({
    where: { eventId: event.id },
    include: { riders: true, user: { select: { name: true } } },
  });

  const available = drivers
    .filter((d) => d.riders.length < d.seats)
    .map((d) => {
      const seatsLeft = d.seats - d.riders.length;
      let distanceKm: number | null = null;
      if (lat !== null && lng !== null && d.lat !== null && d.lng !== null) {
        distanceKm = haversineKm(lat, lng, d.lat, d.lng);
      }
      return {
        id: d.id,
        driverName: d.user.name,
        pickupArea: d.pickupArea,
        seats: d.seats,
        seatsLeft,
        notes: d.notes,
        distanceKm,
      };
    })
    .sort((a, b) => {
      if (a.distanceKm === null && b.distanceKm === null) return 0;
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm;
    });

  return NextResponse.json(available);
}
