"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";
import { generateToken } from "@/lib/token";
import { geocodeAddress } from "@/lib/geocode";
import { auth, signIn } from "@/auth";

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !password) return { error: "All fields required." };
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "Email already registered." };

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({ data: { name, email, passwordHash } });
  await signIn("credentials", { email, password, redirectTo: "/dashboard" });
}

export async function createEvent(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const name = formData.get("name") as string;
  const date = formData.get("date") as string;
  const venue = formData.get("venue") as string;
  const description = (formData.get("description") as string) ?? "";

  if (!name || !date || !venue) return { error: "Name, date, and venue are required." };

  const slug = slugify(name);
  const adminToken = generateToken();

  const event = await prisma.event.create({
    data: { slug, adminToken, name, date, venue, description },
  });

  revalidatePath("/dashboard");
  return { slug: event.slug, adminToken: event.adminToken };
}

export async function registerDriver(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const eventSlug = formData.get("eventSlug") as string;
  const seats = parseInt(formData.get("seats") as string, 10);
  const pickupArea = formData.get("pickupArea") as string;
  const notes = (formData.get("notes") as string) ?? "";

  if (!eventSlug || !pickupArea || isNaN(seats) || seats < 1)
    return { error: "All fields required." };

  const event = await prisma.event.findUnique({ where: { slug: eventSlug } });
  if (!event) return { error: "Event not found." };

  const userId = parseInt(session.user.id, 10);
  const coords = await geocodeAddress(pickupArea);

  await prisma.driver.create({
    data: {
      userId,
      eventId: event.id,
      seats,
      pickupArea,
      notes,
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
    },
  });

  revalidatePath(`/events/${eventSlug}`);
  redirect(`/events/${eventSlug}`);
}

export async function requestRide(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const driverId = parseInt(formData.get("driverId") as string, 10);
  const eventSlug = formData.get("eventSlug") as string;
  const pickupLocation = formData.get("pickupLocation") as string;
  const notes = (formData.get("notes") as string) ?? "";
  const lat = formData.get("lat") ? parseFloat(formData.get("lat") as string) : null;
  const lng = formData.get("lng") ? parseFloat(formData.get("lng") as string) : null;

  if (!driverId || !eventSlug || !pickupLocation)
    return { error: "Missing required fields." };

  const event = await prisma.event.findUnique({ where: { slug: eventSlug } });
  if (!event) return { error: "Event not found." };

  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    include: { riders: true },
  });
  if (!driver) return { error: "Driver not found." };
  if (driver.riders.length >= driver.seats) return { error: "No seats available." };

  const userId = parseInt(session.user.id, 10);

  const existing = await prisma.rider.findFirst({
    where: { userId, eventId: event.id },
  });
  if (existing) {
    await prisma.rider.update({
      where: { id: existing.id },
      data: { driverId, pickupLocation, lat, lng, notes },
    });
  } else {
    await prisma.rider.create({
      data: {
        userId,
        eventId: event.id,
        pickupLocation,
        lat,
        lng,
        notes,
        driverId,
      },
    });
  }

  revalidatePath(`/events/${eventSlug}`);
  redirect(`/events/${eventSlug}`);
}

export async function assignRider(
  riderId: number,
  driverId: number,
  eventSlug: string,
  adminToken: string
) {
  const event = await prisma.event.findUnique({ where: { slug: eventSlug } });
  if (!event || event.adminToken !== adminToken) return { error: "Unauthorized." };

  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    include: { riders: true },
  });
  if (!driver) return { error: "Driver not found." };
  if (driver.riders.filter((r) => r.id !== riderId).length >= driver.seats)
    return { error: "Driver is at capacity." };

  await prisma.rider.update({ where: { id: riderId }, data: { driverId } });
  revalidatePath(`/events/${eventSlug}/admin`);
}

export async function unassignRider(
  riderId: number,
  eventSlug: string,
  adminToken: string
) {
  const event = await prisma.event.findUnique({ where: { slug: eventSlug } });
  if (!event || event.adminToken !== adminToken) return { error: "Unauthorized." };

  await prisma.rider.update({ where: { id: riderId }, data: { driverId: null } });
  revalidatePath(`/events/${eventSlug}/admin`);
}
