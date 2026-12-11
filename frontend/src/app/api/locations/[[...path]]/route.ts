
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    path?: string[];
  }>;
};

type RefreshResult = {
  access: string;
  refresh?: string;
};

const BACKEND_URL = (
  process.env.BACKEND_API_BASE_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const secureCookie = process.env.NODE_ENV === "production";

function clearAuthCookies(response: NextResponse) {
  response.cookies.set("geotrack_access", "", {
    httpOnly: true,
    secure: secureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  response.cookies.set("geotrack_refresh", "", {
    httpOnly: true,
    secure: secureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}

async function refreshAccessToken(
  refreshToken: string
): Promise<RefreshResult | null> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/token/refresh/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh: refreshToken }),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (typeof data.access !== "string") {
      return null;
    }

    return data as RefreshResult;
  } catch {
    return null;
  }
}

async function handleLocationRequest(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { path = [] } = await context.params;

    const isValidGet =
      request.method === "GET" &&
      path.length === 1 &&
      ["latest", "history"].includes(path[0]);

    const isValidPost =
      request.method === "POST" &&
      path.length === 0;

    if (!isValidGet && !isValidPost) {
      return NextResponse.json(
        { detail: "Endpoint not found." },
        { status: 404 }
      );
    }

    // Validate origin for cookie-authenticated POST requests.
    if (request.method === "POST") {
      const origin = request.headers.get("origin");

      if (!origin || origin !== request.nextUrl.origin) {
        return NextResponse.json(
          { detail: "Invalid request origin." },
          { status: 403 }
        );
      }
    }

    const refreshToken =
      request.cookies.get("geotrack_refresh")?.value;

    let accessToken =
      request.cookies.get("geotrack_access")?.value;

    let refreshedTokens: RefreshResult | null = null;
    let shouldClearCookies = false;

    // Obtain a new access token if the access cookie is missing.
    if (!accessToken && refreshToken) {
      refreshedTokens = await refreshAccessToken(refreshToken);
      accessToken = refreshedTokens?.access;

      if (!accessToken) {
        shouldClearCookies = true;
      }
    }

    if (!accessToken) {
      return clearAuthCookies(
        NextResponse.json(
          { detail: "Authentication required. Please log in." },
          { status: 401 }
        )
      );
    }

    const backendPath = path.length
      ? `/${path[0]}/`
      : "/";

    const backendUrl =
      `${BACKEND_URL}/api/v1/locations${backendPath}` +
      request.nextUrl.search;

    const body =
      request.method === "POST"
        ? await request.text()
        : undefined;

    const sendRequest = (token: string) =>
      fetch(backendUrl, {
        method: request.method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body,
        cache: "no-store",
      });

    let backendResponse = await sendRequest(accessToken);

    // Retry once after refreshing an expired access token.
    if (backendResponse.status === 401 && refreshToken) {
      refreshedTokens = await refreshAccessToken(refreshToken);

      if (refreshedTokens) {
        accessToken = refreshedTokens.access;
        backendResponse = await sendRequest(accessToken);
      } else {
        shouldClearCookies = true;
      }
    }

    if (backendResponse.status === 401) {
      shouldClearCookies = true;
    }

    const responseData = await backendResponse
      .json()
      .catch(() => ({
        detail: "Invalid response from Django backend.",
      }));

    const response = NextResponse.json(responseData, {
      status: backendResponse.status,
    });

    if (refreshedTokens?.access) {
      response.cookies.set(
        "geotrack_access",
        refreshedTokens.access,
        {
          httpOnly: true,
          secure: secureCookie,
          sameSite: "lax",
          path: "/",
          maxAge: 15 * 60,
        }
      );
    }

    if (refreshedTokens?.refresh) {
      response.cookies.set(
        "geotrack_refresh",
        refreshedTokens.refresh,
        {
          httpOnly: true,
          secure: secureCookie,
          sameSite: "lax",
          path: "/",
          maxAge: 24 * 60 * 60,
        }
      );
    }

    if (shouldClearCookies) {
      return clearAuthCookies(response);
    }

    return response;
  } catch {
    return NextResponse.json(
      { detail: "Unable to communicate with GeoTrack backend." },
      { status: 502 }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  return handleLocationRequest(request, context);
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  return handleLocationRequest(request, context);
}
