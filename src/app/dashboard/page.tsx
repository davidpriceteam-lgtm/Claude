import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import CreateEventForm from "@/components/CreateEventForm";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = parseInt(session.user.id, 10);

  const driverEvents = await prisma.driver.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { event: { date: "asc" } },
  });

  const riderEvents = await prisma.rider.findMany({
    where: { userId },
    include: { event: true, driver: { include: { user: { select: { name: true } } } } },
    orderBy: { event: { date: "asc" } },
  });

  const allEventSlugs = new Set([
    ...driverEvents.map((d) => d.event.slug),
    ...riderEvents.map((r) => r.event.slug),
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="text-rose-600 font-bold text-lg">
            ride2be
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:block">
              {session.user.name}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="text-sm text-gray-500 hover:text-gray-800"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Hi, {session.user.name?.split(" ")[0]}!
          </h1>
          <p className="text-gray-500">What would you like to do today?</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Create an event</h2>
            <CreateEventForm />
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-1">Have an event link?</h2>
            <p className="text-sm text-gray-500 mb-3">
              Ask the organizer for the event link, then sign up as a driver or rider.
            </p>
            <Link
              href="/events"
              className="block text-center border border-rose-300 text-rose-600 hover:bg-rose-50 font-medium py-2 rounded-lg transition-colors text-sm"
            >
              Browse my events
            </Link>
          </div>
        </div>

        {allEventSlugs.size > 0 && (
          <div>
            <h2 className="font-semibold text-gray-900 mb-3">Your events</h2>
            <div className="space-y-3">
              {driverEvents.map((d) => (
                <Link
                  key={`driver-${d.id}`}
                  href={`/events/${d.event.slug}`}
                  className="block bg-white rounded-xl border border-gray-200 p-4 hover:border-rose-200 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{d.event.name}</p>
                      <p className="text-sm text-gray-500">{d.event.venue}</p>
                    </div>
                    <span className="text-xs bg-green-100 text-green-700 font-medium px-2 py-1 rounded-full">
                      Driver
                    </span>
                  </div>
                </Link>
              ))}
              {riderEvents
                .filter((r) => !driverEvents.some((d) => d.event.slug === r.event.slug))
                .map((r) => (
                  <Link
                    key={`rider-${r.id}`}
                    href={`/events/${r.event.slug}`}
                    className="block bg-white rounded-xl border border-gray-200 p-4 hover:border-rose-200 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{r.event.name}</p>
                        <p className="text-sm text-gray-500">
                          {r.driver
                            ? `Matched with ${r.driver.user.name}`
                            : "Waiting for match"}
                        </p>
                      </div>
                      <span className="text-xs bg-rose-100 text-rose-700 font-medium px-2 py-1 rounded-full">
                        Rider
                      </span>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
