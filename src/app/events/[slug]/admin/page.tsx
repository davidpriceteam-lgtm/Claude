import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import EventHeader from "@/components/EventHeader";
import MatchingBoard from "@/components/MatchingBoard";

export default async function AdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { slug } = await params;
  const { token } = await searchParams;

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      drivers: {
        include: {
          user: { select: { name: true } },
          riders: {
            include: { user: { select: { name: true } } },
          },
        },
      },
      riders: {
        where: { driverId: null },
        include: { user: { select: { name: true } } },
      },
    },
  });

  if (!event) notFound();

  if (!token || token !== event.adminToken) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 max-w-sm text-center">
          <p className="text-4xl mb-3">🔒</p>
          <h1 className="font-bold text-gray-900 mb-2">Admin access required</h1>
          <p className="text-sm text-gray-500">
            This page requires the private admin link. Check the link you received when you
            created the event.
          </p>
          <Link
            href={`/events/${slug}`}
            className="mt-4 block text-rose-600 hover:underline text-sm"
          >
            Go to event page
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={`/events/${slug}`} className="text-gray-500 hover:text-gray-800">
              ← Event
            </Link>
            <span className="text-rose-600 font-bold">ride2be</span>
          </div>
          <span className="text-xs bg-amber-100 text-amber-700 font-medium px-2 py-1 rounded-full">
            Admin view
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <EventHeader
          name={event.name}
          date={event.date}
          venue={event.venue}
          description={event.description}
        />

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h2 className="font-semibold text-gray-900 mb-6">Ride matching</h2>
          <MatchingBoard
            eventSlug={slug}
            adminToken={token}
            drivers={event.drivers}
            unmatched={event.riders}
          />
        </div>
      </main>
    </div>
  );
}
