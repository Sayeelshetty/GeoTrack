
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  MapPin,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Invalid login credentials.");
      }

      setPassword("");
      router.replace("/dashboard");
      
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen bg-white">

      {/* Left branding section */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3">
            <MapPin size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold">GeoTrack</h1>
            <p className="text-xs text-slate-400">
              Location Intelligence
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-700 px-4 py-2 text-xs text-slate-300">
            <Activity size={15} className="text-blue-400" />
            Geospatial Tracking Platform
          </div>

          <h2 className="text-5xl font-bold leading-tight">
            Your locations.
            <span className="block text-blue-400">
              One connected view.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-400">
            Monitor GPS locations, visualize historical movement,
            and manage location records through one integrated dashboard.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <MapPin className="text-blue-400" size={23} />
              <h3 className="mt-4 font-semibold">Location tracking</h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Capture and visualize GPS coordinates.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <ShieldCheck className="text-green-400" size={23} />
              <h3 className="mt-4 font-semibold">Secure access</h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                JWT-based authentication and protected APIs.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          GeoTrack · Full-Stack Geospatial Location Portal
        </p>
      </section>

      {/* Login form */}
      <section className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-5 py-12 lg:w-1/2">
        <div className="w-full max-w-md">

          <div className="mb-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <LockKeyhole size={23} />
            </div>

            <p className="text-sm font-semibold text-blue-600">
              SECURE WORKSPACE
            </p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Welcome back
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Sign in to access your GeoTrack dashboard.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Username
              </label>

              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                autoComplete="username"
                maxLength={150}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !username.trim() || !password}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to GeoTrack"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-8 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-green-600" />
            <p className="text-xs leading-5 text-slate-500">
              Your login is protected using Django JWT authentication.
              Tokens are stored in secure HttpOnly cookies.
            </p>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            GeoTrack · Secure Location Management
          </p>
        </div>
      </section>
    </main>
  );
}
