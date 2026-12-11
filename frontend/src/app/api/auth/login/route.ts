
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.BACKEND_API_BASE_URL ||
  "http://127.0.0.1:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const username =
      typeof body.username === "string"
        ? body.username.trim()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    if (!username || !password) {
      return NextResponse.json(
        { detail: "Username and password are required." },
        { status: 400 }
      );
    }

    const backendResponse = await fetch(
      `${BACKEND_URL}/api/token/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
        cache: "no-store",
      }
    );

    const data = await backendResponse.json().catch(() => null);

    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          detail:
            data?.detail || "Invalid username or password.",
        },
        { status: backendResponse.status }
      );
    }

    if (!data?.access || !data?.refresh) {
      return NextResponse.json(
        { detail: "Authentication server returned invalid tokens." },
        { status: 502 }
      );
    }

    const response = NextResponse.json({
      authenticated: true,
      message: "Login successful.",
    });

    const secure = process.env.NODE_ENV === "production";

    // Short-lived access token
    response.cookies.set("geotrack_access", data.access, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 15 * 60,
    });

    // Refresh token
    response.cookies.set("geotrack_refresh", data.refresh, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { detail: "Unable to connect to the authentication server." },
      { status: 502 }
    );
  }
}
