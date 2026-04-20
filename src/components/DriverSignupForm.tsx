"use client";

import { useActionState } from "react";
import { registerDriver } from "@/app/actions";

type State = { error?: string } | null;

export default function DriverSignupForm({ eventSlug }: { eventSlug: string }) {
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (_prev, formData) => {
      const result = await registerDriver(formData);
      return result ?? null;
    },
    null
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="eventSlug" value={eventSlug} />
      {state?.error && (
        <p className="text-sm text-red-600 bg-red-50 rounded p-2">{state.error}</p>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pickup area / starting address
        </label>
        <input
          name="pickupArea"
          type="text"
          placeholder="e.g. 123 Main St, Seattle, WA"
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
        <p className="text-xs text-gray-500 mt-1">
          We&apos;ll use this to help nearby riders find you.
        </p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Seats available (not counting yourself)
        </label>
        <input
          name="seats"
          type="number"
          min={1}
          max={8}
          defaultValue={2}
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes <span className="text-gray-400">(optional)</span>
        </label>
        <textarea
          name="notes"
          rows={2}
          placeholder="e.g. Happy to pick up in Fremont or Capitol Hill"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-rose-500 hover:bg-rose-600 text-white font-semibold py-2 rounded-lg disabled:opacity-50 transition-colors"
      >
        {pending ? "Registering…" : "Register as driver"}
      </button>
    </form>
  );
}
