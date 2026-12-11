
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock3,
  Compass,
  Crosshair,
  LayoutDashboard,
  LogOut,
  MapPin,
  Navigation,
  RefreshCw,
  Radio,
  Route,
  ShieldCheck,
  Signal,
  Wifi,
} from "lucide-react";

import MapContainer from "@/components/MapContainer";

import {
  createLocation,
  getLatestLocations,
  getLocationHistory,
} from "@/services/api";

import type { LocationRecord } from "@/types/location";


export default function DashboardPage() {
  const [userIdentifier, setUserIdentifier] =
    useState("intern_01");

  const [latestLocations, setLatestLocations] =
    useState<LocationRecord[]>([]);

  const [history, setHistory] =
    useState<LocationRecord[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [autoTracking, setAutoTracking] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeSection, setActiveSection] = useState<"dashboard" | "history" | "tracking">("dashboard");

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Clear the local session and ask Django to revoke the refresh token.
  async function handleLogout() {
    setIsLoggingOut(true);
    setErrorMessage("");
    setAutoTracking(false);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to log out. Please try again."
        );
      }

      // The logout route clears the HttpOnly cookies even if Django's
      // server-side blacklist is unavailable. A false revocation flag
      // should be reported by the logout API response for verification.
      window.location.replace("/login");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to log out. Please try again."
      );
      setIsLoggingOut(false);
    }
  }

  // Fetch locations from Django
  const refreshData = useCallback(async () => {
    const [latest, locationHistory] = await Promise.all([
      getLatestLocations(),
      getLocationHistory(userIdentifier),
    ]);

    setLatestLocations(latest);
    setHistory(locationHistory);
  }, [userIdentifier]);

  // Initial data loading
  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const [latest, locationHistory] = await Promise.all([
          getLatestLocations(),
          getLocationHistory(userIdentifier),
        ]);

        if (active) {
          setLatestLocations(latest);
          setHistory(locationHistory);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load location data."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [userIdentifier]);

  // Capture browser GPS and save it through Django
  const syncLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setErrorMessage(
        "Your browser does not support GPS location."
      );
      return;
    }

    setIsSyncing(true);
    setErrorMessage("");
    setSuccessMessage("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await createLocation({
            user_identifier: userIdentifier,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });

          await refreshData();

          setSuccessMessage(
            "Your location was successfully saved."
          );
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to save your location."
          );
        } finally {
          setIsSyncing(false);
        }
      },

      (error) => {
        const messages: Record<number, string> = {
          1: "Location permission was denied. Please allow location access.",
          2: "Your current location is unavailable.",
          3: "Location request timed out. Please try again.",
        };

        setErrorMessage(
          messages[error.code] ||
            "Unable to retrieve your current GPS location."
        );

        setIsSyncing(false);
      },

      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  }, [userIdentifier, refreshData]);

  // Automatic location sync every 30 seconds
 
  useEffect(() => {
  if (!autoTracking) {
    return;
  }

  const intervalId = window.setInterval(() => {
    syncLocation();
  }, 30000);

  return () => {
    window.clearInterval(intervalId);
  };
}, [autoTracking, syncLocation]);

  const currentLocation =
    latestLocations.find(
      (location) =>
        location.user_identifier === userIdentifier
    ) || history[history.length - 1] || null;

  const latestLatitude = currentLocation
    ? Number(currentLocation.latitude).toFixed(6)
    : "--";

  const latestLongitude = currentLocation
    ? Number(currentLocation.longitude).toFixed(6)
    : "--";

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">

      {/* SIDEBAR */}

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[250px] flex-col border-r border-slate-200 bg-white lg:flex">

        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-7">
          <div className="rounded-xl bg-blue-600 p-2.5 text-white">
            <Navigation size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              GeoTrack
            </h1>
            <p className="text-xs text-slate-400">
              Location Intelligence
            </p>
          </div>
        </div>

        <div className="px-4 py-7">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
            Workspace
          </p>

          <nav aria-label="Dashboard sections" className="mt-4 space-y-2">
            <a
              href="#dashboard-overview"
              onClick={() => setActiveSection("dashboard")}
              aria-current={activeSection === "dashboard" ? "location" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
                activeSection === "dashboard"
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-blue-700"
              }`}
            >
              <LayoutDashboard size={19} />
              <span className="text-sm font-semibold">Dashboard</span>
            </a>

            <a
              href="#location-history"
              onClick={() => setActiveSection("history")}
              aria-current={activeSection === "history" ? "location" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
                activeSection === "history"
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-blue-700"
              }`}
            >
              <Route size={19} />
              <span className="text-sm font-medium">Location History</span>
            </a>

            <a
              href="#tracking-controls"
              onClick={() => setActiveSection("tracking")}
              aria-current={activeSection === "tracking" ? "location" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
                activeSection === "tracking"
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-blue-700"
              }`}
            >
              <Compass size={19} />
              <span className="text-sm font-medium">Tracking</span>
            </a>
          </nav>
        </div>

      </aside>


      {/* MAIN CONTENT */}

      <section className="min-h-screen lg:ml-[250px]">

        {/* HEADER */}

        <header className="sticky top-0 z-10 flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 md:px-8">

          <div>
            <p className="text-xs text-slate-400">
              Workspace / Overview
            </p>

            <h2 className="mt-1 text-lg font-bold">
              Location Dashboard
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-medium text-green-700 sm:flex">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Backend connected when API requests succeed
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              title="Log out of GeoTrack"
              aria-label="Log out of GeoTrack"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                GT
              </span>
              <span>{isLoggingOut ? "Signing out..." : "Log out"}</span>
              <LogOut size={16} />
            </button>
          </div>
        </header>


        {/* DASHBOARD BODY */}

        <div className="mx-auto max-w-[1500px] space-y-6 p-5 md:p-8">

          {/* INTRO */}

          <div
            id="dashboard-overview"
            className="scroll-mt-24 flex flex-col justify-between gap-5 md:flex-row md:items-center"
          >
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Welcome to GeoTrack
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Monitor device locations and historical movement.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={refreshData}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>

              <button
                type="button"
                onClick={syncLocation}
                disabled={isSyncing}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSyncing ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Crosshair size={17} />
                )}

                {isSyncing
                  ? "Syncing location..."
                  : "Check In / Sync Location"}
              </button>
            </div>
          </div>


          {/* MESSAGES */}

          {successMessage && (
            <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <CheckCircle2 size={19} />
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <AlertCircle size={19} />
              <span>{errorMessage}</span>
            </div>
          )}


          {/* DEVICE IDENTIFIER */}

          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Tracking Identifier
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Select the identifier used when saving location records.
              </p>
            </div>

            <input
              value={userIdentifier}
              onChange={(event) =>
                setUserIdentifier(event.target.value)
              }
              maxLength={100}
              placeholder="Enter user identifier"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
            />
          </div>


          {/* STATISTICS */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Recorded Locations"
              value={history.length.toString()}
              subtitle="Saved location records"
              icon={<MapPin size={20} />}
              iconStyle="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="Latest Latitude"
              value={latestLatitude}
              subtitle="Most recent saved coordinate"
              icon={<Navigation size={20} />}
              iconStyle="bg-indigo-50 text-indigo-600"
            />

            <StatCard
              title="Latest Longitude"
              value={latestLongitude}
              subtitle="Most recent saved coordinate"
              icon={<Compass size={20} />}
              iconStyle="bg-violet-50 text-violet-600"
            />

            <StatCard
              title="GPS Accuracy"
              value={
                currentLocation?.accuracy != null
                  ? `${currentLocation.accuracy.toFixed(1)} m`
                  : "--"
              }
              subtitle="Last recorded accuracy"
              icon={<Signal size={20} />}
              iconStyle="bg-green-50 text-green-600"
            />

          </div>


          {/* MAP AND TRACKING PANEL */}

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

            {/* MAP */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-2">

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">

                <div>
                  <h3 className="font-bold text-slate-800">
                    Live Location Map
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Current position and recorded travel trail
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                  <Wifi size={14} />
                  GPS Map
                </div>
              </div>

              <MapContainer locations={history} />

              <div className="flex flex-wrap gap-5 border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  Latest location
                </span>

                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  Previous locations
                </span>

                <span className="flex items-center gap-2">
                  <span className="h-[3px] w-5 rounded bg-blue-600" />
                  Travel trail
                </span>
              </div>
            </div>


            {/* TRACKING CONTROLS */}

            <div
              id="tracking-controls"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5"
            >

              <div className="flex items-center gap-2">
                <Activity className="text-blue-600" size={20} />

                <h3 className="font-bold">
                  Tracking Controls
                </h3>
              </div>

              <p className="mt-2 text-sm text-slate-500">
                Manage automatic GPS synchronization.
              </p>

              <div className="mt-7 rounded-xl bg-slate-50 p-4">

                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    Automatic Tracking
                  </span>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoTracking}
                    aria-label="Automatic tracking"
                    onClick={() =>
                      setAutoTracking(!autoTracking)
                    }
                    className={`relative h-7 w-12 rounded-full transition ${
                      autoTracking
                        ? "bg-blue-600"
                        : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        autoTracking
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <p className="mt-3 text-xs leading-5 text-slate-500">
                  {autoTracking
                    ? "Automatic location capture is enabled. The browser will request a new GPS position every 30 seconds."
                    : "Automatic location capture is currently disabled."}
                </p>

                {autoTracking && (
                  <div className="mt-3 flex items-center gap-2 text-xs font-medium text-green-700">
                    <Radio size={15} className="animate-pulse" />
                    Tracking enabled
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-4">

                <InfoRow
                  label="Sync Interval"
                  value="30 seconds"
                />

                <InfoRow
                  label="Tracking Identifier"
                  value={userIdentifier || "--"}
                />

                <InfoRow
                  label="Stored Records"
                  value={history.length.toString()}
                />

                <InfoRow
                  label="GPS Status"
                  value={
                    currentLocation
                      ? "Location available"
                      : "Waiting for location"
                  }
                />
              </div>

              <button
                type="button"
                onClick={syncLocation}
                disabled={isSyncing}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Crosshair size={17} />
                Capture Location Now
              </button>

            </div>
          </div>


          {/* LOCATION HISTORY TABLE */}

          <div
            id="location-history"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">

              <div>
                <h3 className="font-bold text-slate-800">
                  Recent Location History
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Previously recorded GPS positions
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock3 size={15} />
                Chronological records
              </div>
            </div>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[650px] text-left text-sm">

                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      User Identifier
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Latitude
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Longitude
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Accuracy
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Timestamp
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        Loading location history...
                      </td>
                    </tr>
                  ) : history.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        No location records found.
                        Use Check In / Sync Location to record your first GPS position.
                      </td>
                    </tr>
                  ) : (
                    [...history]
                      .reverse()
                      .slice(0, 10)
                      .map((location) => (
                        <tr
                          key={location.id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-5 py-4 font-medium text-slate-800">
                            {location.user_identifier}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {location.latitude}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {location.longitude}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {location.accuracy != null
                              ? `${location.accuracy.toFixed(1)} m`
                              : "--"}
                          </td>

                          <td className="px-5 py-4 text-slate-500">
                            {formatTime(location.timestamp)}
                          </td>
                        </tr>
                      ))
                  )}

                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
              Showing up to 10 most recent records for {userIdentifier}.
            </div>

          </div>

          <footer className="pb-5 text-center text-xs text-slate-400">
            GeoTrack · Full-Stack Geospatial Location Portal
          </footer>

        </div>
      </section>
    </main>
  );
}


// STATISTICS CARD

function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconStyle,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  iconStyle: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/60">

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${iconStyle}`}>
          {icon}
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </h3>

      <p className="mt-2 text-xs text-slate-400">
        {subtitle}
      </p>

    </div>
  );
}


// TRACKING INFORMATION ROW

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
      <span className="text-xs text-slate-500">
        {label}
      </span>

      <span className="break-all text-right text-xs font-semibold text-slate-800">
        {value}
      </span>
    </div>
  );
}
