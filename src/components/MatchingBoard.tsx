"use client";

import { useTransition, useState } from "react";
import { assignRider, unassignRider } from "@/app/actions";

interface Rider {
  id: number;
  pickupLocation: string;
  notes: string;
  driverId: number | null;
  user: { name: string };
}

interface Driver {
  id: number;
  seats: number;
  pickupArea: string;
  notes: string;
  user: { name: string };
  riders: Rider[];
}

interface Props {
  eventSlug: string;
  adminToken: string;
  drivers: Driver[];
  unmatched: Rider[];
}

export default function MatchingBoard({ eventSlug, adminToken, drivers, unmatched }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function assign(riderId: number, driverId: number) {
    startTransition(async () => {
      const result = await assignRider(riderId, driverId, eventSlug, adminToken);
      if (result?.error) setError(result.error);
      else setError("");
    });
  }

  function unassign(riderId: number) {
    startTransition(async () => {
      const result = await unassignRider(riderId, eventSlug, adminToken);
      if (result?.error) setError(result.error);
      else setError("");
    });
  }

  return (
    <div className={isPending ? "opacity-60 pointer-events-none" : ""}>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded p-2 mb-4">{error}</p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold text-gray-800 mb-3">
            Unmatched riders ({unmatched.length})
          </h2>
          {unmatched.length === 0 ? (
            <p className="text-gray-400 text-sm">All riders are matched!</p>
          ) : (
            <div className="space-y-3">
              {unmatched.map((rider) => (
                <div
                  key={rider.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
                >
                  <p className="font-medium text-gray-900">{rider.user.name}</p>
                  <p className="text-sm text-gray-600">📍 {rider.pickupLocation}</p>
                  {rider.notes && (
                    <p className="text-sm text-gray-500 mt-1">{rider.notes}</p>
                  )}
                  <div className="mt-3 flex gap-2 items-center">
                    <select
                      className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                      defaultValue=""
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (val) assign(rider.id, val);
                        e.target.value = "";
                      }}
                    >
                      <option value="">Assign to driver…</option>
                      {drivers
                        .filter((d) => d.riders.length < d.seats)
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.user.name} — {d.pickupArea} ({d.seats - d.riders.length} seats left)
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-semibold text-gray-800 mb-3">Drivers ({drivers.length})</h2>
          {drivers.length === 0 ? (
            <p className="text-gray-400 text-sm">No drivers yet.</p>
          ) : (
            <div className="space-y-4">
              {drivers.map((driver) => (
                <div
                  key={driver.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{driver.user.name}</p>
                      <p className="text-sm text-gray-600">📍 {driver.pickupArea}</p>
                    </div>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        driver.riders.length >= driver.seats
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {driver.riders.length}/{driver.seats}
                    </span>
                  </div>
                  {driver.notes && (
                    <p className="text-sm text-gray-500 mt-1">{driver.notes}</p>
                  )}
                  {driver.riders.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {driver.riders.map((rider) => (
                        <div
                          key={rider.id}
                          className="flex items-center justify-between bg-rose-50 rounded-lg px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-800">
                              {rider.user.name}
                            </p>
                            <p className="text-xs text-gray-500">{rider.pickupLocation}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => unassign(rider.id)}
                            className="text-xs text-red-500 hover:text-red-700 font-medium ml-2"
                          >
                            Unassign
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
