"use client";

import { useState, useTransition } from "react";
import { requestRide } from "@/app/actions";

interface Driver {
  id: number;
  driverName: string;
  pickupArea: string;
  seats: number;
  seatsLeft: number;
  notes: string;
  distanceKm: number | null;
}

export default function RiderLocationPicker({ eventSlug }: { eventSlug: string }) {
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [drivers, setDrivers] = useState<Driver[] | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [pickupLocation, setPickupLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  async function fetchDrivers(riderLat: number | null, riderLng: number | null) {
    setLoadingDrivers(true);
    setError("");
    try {
      const params = riderLat !== null && riderLng !== null
        ? `?lat=${riderLat}&lng=${riderLng}`
        : "";
      const res = await fetch(`/api/events/${eventSlug}/drivers${params}`);
      const data = await res.json();
      setDrivers(Array.isArray(data) ? data : []);
    } catch {
      setError("Failed to load available drivers.");
    } finally {
      setLoadingDrivers(false);
    }
  }

  function useGPS() {
    setLoadingLocation(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(latitude);
        setLng(longitude);
        setLocationLabel(`GPS location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        setLoadingLocation(false);
        await fetchDrivers(latitude, longitude);
      },
      () => {
        setError("Could not get GPS location. Please enter your address below.");
        setLoadingLocation(false);
      }
    );
  }

  async function searchByAddress() {
    if (!address.trim()) return;
    setLoadingLocation(true);
    setError("");
    try {
      const res = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      if (!res.ok) throw new Error("Not found");
      const coords = await res.json();
      setLat(coords.lat);
      setLng(coords.lng);
      setLocationLabel(address);
      setLoadingLocation(false);
      await fetchDrivers(coords.lat, coords.lng);
    } catch {
      setError("Address not found. Try a more specific address.");
      setLoadingLocation(false);
    }
  }

  function handleRequestRide(driver: Driver) {
    setSelectedDriver(driver);
    setPickupLocation(locationLabel);
  }

  function submitRequest() {
    if (!selectedDriver || !pickupLocation.trim()) return;
    startTransition(async () => {
      const formData = new FormData();
      formData.set("driverId", String(selectedDriver.id));
      formData.set("eventSlug", eventSlug);
      formData.set("pickupLocation", pickupLocation);
      formData.set("notes", notes);
      if (lat !== null) formData.set("lat", String(lat));
      if (lng !== null) formData.set("lng", String(lng));
      const result = await requestRide(formData);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <p className="font-medium text-gray-700">Where are you coming from?</p>

        <button
          type="button"
          onClick={useGPS}
          disabled={loadingLocation}
          className="w-full flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-medium py-2 rounded-lg disabled:opacity-50 transition-colors"
        >
          <span>📍</span>
          {loadingLocation ? "Getting location…" : "Use my current location"}
        </button>

        <div className="flex items-center gap-2">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchByAddress()}
            placeholder="Enter your address"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
          <button
            type="button"
            onClick={searchByAddress}
            disabled={loadingLocation || !address.trim()}
            className="bg-gray-700 hover:bg-gray-800 text-white text-sm font-medium px-4 rounded-lg disabled:opacity-50 transition-colors"
          >
            Search
          </button>
        </div>

        {locationLabel && (
          <p className="text-sm text-green-700 bg-green-50 rounded p-2">
            ✓ Location set: {locationLabel}
          </p>
        )}
        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded p-2">{error}</p>
        )}
      </div>

      {loadingDrivers && (
        <div className="text-center text-gray-500 py-6">Loading nearby drivers…</div>
      )}

      {drivers !== null && !loadingDrivers && (
        <div>
          <h2 className="font-semibold text-gray-800 mb-3">
            {drivers.length === 0
              ? "No available drivers found."
              : `${drivers.length} driver${drivers.length !== 1 ? "s" : ""} available`}
          </h2>
          <div className="space-y-3">
            {drivers.map((driver) => (
              <div
                key={driver.id}
                className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900">{driver.driverName}</p>
                    <p className="text-sm text-gray-600">📍 {driver.pickupArea}</p>
                    {driver.notes && (
                      <p className="text-sm text-gray-500 mt-1">{driver.notes}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    {driver.distanceKm !== null && (
                      <p className="text-xs font-medium text-rose-600 mb-1">
                        {driver.distanceKm < 1
                          ? `${Math.round(driver.distanceKm * 1000)} m away`
                          : `${driver.distanceKm.toFixed(1)} km away`}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">
                      {driver.seatsLeft}/{driver.seats} seats left
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRequestRide(driver)}
                  className="mt-3 w-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-medium py-1.5 rounded-lg transition-colors"
                >
                  Request this ride
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedDriver && (
        <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4">
            <h3 className="font-semibold text-lg">
              Request ride with {selectedDriver.driverName}
            </h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your pickup location
              </label>
              <input
                type="text"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes <span className="text-gray-400">(optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded p-2">{error}</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedDriver(null)}
                className="flex-1 border border-gray-300 text-gray-700 font-medium py-2 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitRequest}
                disabled={isPending || !pickupLocation.trim()}
                className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-medium py-2 rounded-lg disabled:opacity-50 transition-colors"
              >
                {isPending ? "Sending…" : "Confirm request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
