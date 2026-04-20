import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import Link from "next/link";
import EventHeader from "@/components/EventHeader";

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      drivers: {
        include: {
          user: { select: { name: true } },
          riders: { include: { user: { select: { name: true } } } },
        },
      },
      riders: {
        where: { driverId: null },
        include: { user: { select: { name: true } } },
      },
    },
  });

  if (!event) notFound();

  const userId = session?.user?.id ? parseInt(session.user.id, 10) : null;
  const isDriver = userId
    ? event.drivers.some((d) => d.userId === userId)
    : false;
  const riderRecord = userId
    ? event.drivers
        .flatMap((d) => d.riders)
        .find((r) => r.userId === userId) ??
      event.riders.find((r) => r.userId === userId)
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/dashboard" className="text-rose-600 font-bold text-lg">
            ride2be
          </Link>
          {session?.user && (
            <span className="text-sm text-gray-500">{session.user.name}</span>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <EventHeader
          name={event.name}
          date={event.date}
          venue={event.venue}
          description={event.description}
        />

        <div className="grid grid-cols-2 gap-3">
          <Link
            href={`/events/${slug}/drive`}
            className={`block text-center font-semibold py-3 rounded-xl transition-colors ${
              isDriver
                ? "bg-green-100 text-green-700 border border-green-200"
                : "bg-rose-500 hover:bg-rose-600 text-white"
            }`}
          >
            {isDriver ? "✓ You're driving" : "I'll drive"}
          </Link>
          <Link
            href={`/events/${slug}/ride`}
            className={`block text-center font-semibold py-3 rounded-xl transition-colors ${
              riderRecord
                ? "bg-blue-100 text-blue-700 border border-blue-200"
                : "border border-rose-300 text-rose-600 hover:bg-rose-50"
            }`}
          >
            {riderRecord?.driverId ? "✓ Ride confirmed" : riderRecord ? "✓ Waiting for match" : "I need a ride"}
          </Link>
        </div>

        <div>
          <h2 className="font-semibold text-gray-800 mb-3">
            Drivers ({event.drivers.length})
          </h2>
          {event.drivers.length === 0 ? (
            <p className="text-gray-400 text-sm">No drivers yet.</p>
          ) : (
            <div className="space-y-3">
              {event.drivers.map((driver) => {
                const seatsLeft = driver.seats - driver.riders.length;
                return (
                  <div
                    key={driver.id}
                    className="bg-white rounded-xl border border-gray-200 shadow-sm p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">
                          {driver.user.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          📍 {driver.pickupArea}
                        </p>
                        {driver.notes && (
                          <p className="text-sm text-gray-500 mt-1">
                            {driver.notes}
                          </p>
                        )}
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full ${
                          seatsLeft === 0
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {seatsLeft === 0 ? "Full" : `${seatsLeft} seat${seatsLeft !== 1 ? "s" : ""} left`}
                      </span>
                    </div>
                    {driver.riders.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-500 mb-1">Passengers:</p>
                        <div className="flex flex-wrap gap-1">
                          {driver.riders.map((r) => (
                            <span
                              key={r.id}
                              className="text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full"
                            >
                              {r.user.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {event.riders.length > 0 && (
          <div>
            <h2 className="font-semibold text-gray-800 mb-3">
              Still need a ride ({event.riders.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {event.riders.map((r) => (
                <span
                  key={r.id}
                  className="text-sm bg-white border border-gray-200 rounded-full px-3 py-1"
                >
                  {r.user.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
