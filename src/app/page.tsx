import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white">
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-4xl mb-4">💍</p>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">ride2be</h1>
        <p className="text-xl text-gray-600 mb-2">
          Coordinate wedding rides with ease.
        </p>
        <p className="text-gray-500 mb-10 max-w-lg mx-auto">
          Drivers with spare seats and guests who need a lift — matched together
          for the big day.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
          <Link
            href="/register"
            className="bg-rose-500 hover:bg-rose-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="border border-rose-300 text-rose-600 hover:bg-rose-50 font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Sign in
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          {[
            {
              emoji: "🚗",
              title: "Drivers",
              desc: "List your spare seats and pickup area. Riders near you will find you automatically.",
            },
            {
              emoji: "📍",
              title: "Riders",
              desc: "Share your location or enter an address. See available drivers sorted by distance.",
            },
            {
              emoji: "💌",
              title: "Organizers",
              desc: "Create the event, share the link, and use the private admin view to finalize assignments.",
            },
          ].map(({ emoji, title, desc }) => (
            <div
              key={title}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
            >
              <p className="text-3xl mb-2">{emoji}</p>
              <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
