import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import Link from "next/link";
import EventHeader from "@/components/EventHeader";
import DriverSignupForm from "@/components/DriverSignupForm";

export default async function DrivePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const event = await prisma.event.findUnique({ where: { slug } });
  if (!event) notFound();

  const userId = parseInt(session.user.id, 10);
  const existing = await prisma.driver.findFirst({
    where: { userId, eventId: event.id },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href={`/events/${slug}`} className="text-gray-500 hover:text-gray-800">
            ← Back
          </Link>
          <span className="text-rose-600 font-bold">ride2be</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <EventHeader
          name={event.name}
          date={event.date}
          venue={event.venue}
        />

        {existing ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-5">
            <p className="font-semibold text-green-800 mb-1">
              You&apos;re registered as a driver!
            </p>
            <p className="text-sm text-green-700">
              Pickup area: {existing.pickupArea} &middot; {existing.seats} seat
              {existing.seats !== 1 ? "s" : ""}
            </p>
            <Link
              href={`/events/${slug}`}
              className="mt-3 block text-center bg-rose-500 hover:bg-rose-600 text-white font-medium py-2 rounded-lg transition-colors text-sm"
            >
              Back to event
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Register as a driver</h2>
            <DriverSignupForm eventSlug={slug} />
          </div>
        )}
      </main>
    </div>
  );
}
