
import type {
  LocationRecord,
  CreateLocationPayload,
} from "@/types/location";

const API_BASE_URL = "/api/locations";

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Unable to connect to GeoTrack. Check that both servers are running."
    );
  }

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    if (typeof window !== "undefined") {
      window.location.replace("/login");
    }

    throw new Error(
      "Your session has expired. Please log in again."
    );
  }

  if (!response.ok) {
    throw new Error(
      data?.detail ||
        data?.error ||
        JSON.stringify(data) ||
        `Request failed with status ${response.status}`
    );
  }

  return data as T;
}

export async function createLocation(
  payload: CreateLocationPayload
): Promise<LocationRecord> {
  const normalizedPayload: CreateLocationPayload = {
    ...payload,
    latitude: Number(payload.latitude.toFixed(6)),
    longitude: Number(payload.longitude.toFixed(6)),
  };

  return apiRequest<LocationRecord>("", {
    method: "POST",
    body: JSON.stringify(normalizedPayload),
  });
}

export async function getLatestLocations(): Promise<LocationRecord[]> {
  return apiRequest<LocationRecord[]>("/latest");
}

export async function getLocationHistory(
  userIdentifier: string
): Promise<LocationRecord[]> {
  const params = new URLSearchParams({
    user_identifier: userIdentifier,
  });

  return apiRequest<LocationRecord[]>(
    `/history?${params.toString()}`
  );
}
