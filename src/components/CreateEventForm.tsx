"use client";

import { useActionState } from "react";
import { createEvent } from "@/app/actions";

type State = { error?: string; slug?: string; adminToken?: string } | null;

export default function CreateEventForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (_prev, formData) => {
      const result = await createEvent(formData);
      return result ?? null;
    },
    null
  );

  if (state?.slug) {
    const eventUrl = `${window.location.origin}/events/${state.slug}`;
    const adminUrl = `${window.location.origin}/events/${state.slug}/admin?token=${state.adminToken}`;
    return (
      <div className="space-y-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="font-semibold text-green-800 mb-3">Event created!</p>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 mb-1">Share this link with guests:</p>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={eventUrl}
                  className="flex-1 text-sm bg-white border border-gray-300 rounded px-2 py-1"
                />
                <button
                  onClick={() => navigator.clipboard.writeText(eventUrl)}
                  className="text-xs bg-rose-500 text-white px-2 py-1 rounded hover:bg-rose-600"
                >
                  Copy
                </button>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">
                Your private admin link (bookmark this!):
              </p>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={adminUrl}
                  className="flex-1 text-sm bg-white border border-gray-300 rounded px-2 py-1"
                />
                <button
                  onClick={() => navigator.clipboard.writeText(adminUrl)}
                  className="text-xs bg-gray-600 text-white px-2 py-1 rounded hover:bg-gray-700"
                >
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>
        <a
          href={`/events/${state.slug}`}
          className="block text-center bg-rose-500 hover:bg-rose-600 text-white font-semibold py-2 rounded-lg transition-colors"
        >
          Go to event page
        </a>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="text-sm text-red-600 bg-red-50 rounded p-2">{state.error}</p>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Event name
        </label>
        <input
          name="name"
          type="text"
          placeholder="Sarah & Tom's Wedding"
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
        <input
          name="date"
          type="date"
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
        <input
          name="venue"
          type="text"
          placeholder="The Grand Hall, 123 Main St"
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-gray-400">(optional)</span>
        </label>
        <textarea
          name="description"
          rows={2}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-rose-500 hover:bg-rose-600 text-white font-semibold py-2 rounded-lg disabled:opacity-50 transition-colors"
      >
        {pending ? "Creating…" : "Create event"}
      </button>
    </form>
  );
}
