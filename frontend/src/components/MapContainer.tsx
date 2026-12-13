"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  GoogleMap,
  InfoWindow,
  Marker,
  Polyline,
  useJsApiLoader,
} from "@react-google-maps/api";

import type { LocationRecord } from "@/types/location";

interface MapContainerProps {
  locations: LocationRecord[];
}

const containerStyle = {
  width: "100%",
  height: "460px",
};

const defaultCenter = {
  lat: 12.9716,
  lng: 77.5946,
};

const defaultZoom = 12;

const mapOptions: google.maps.MapOptions = {
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: true,
  clickableIcons: false,
  gestureHandling: "greedy",
};

function GoogleMapView({ locations }: MapContainerProps) {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [selectedLocation, setSelectedLocation] =
    useState<LocationRecord | null>(null);

  // Normalize and sort records so the polyline always follows time order.
  const validLocations = useMemo(() => {
    return locations
      .map((location) => ({
        ...location,
        lat: Number(location.latitude),
        lng: Number(location.longitude),
      }))
      .filter(
        (location) =>
          Number.isFinite(location.lat) &&
          Number.isFinite(location.lng) &&
          location.lat >= -90 &&
          location.lat <= 90 &&
          location.lng >= -180 &&
          location.lng <= 180
      )
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() -
          new Date(b.timestamp).getTime()
      );
  }, [locations]);

  const latestLocation = validLocations[validLocations.length - 1] ?? null;

  const routePath = useMemo(
    () =>
      validLocations.map((location) => ({
        lat: location.lat,
        lng: location.lng,
      })),
    [validLocations]
  );

  const center = latestLocation
    ? { lat: latestLocation.lat, lng: latestLocation.lng }
    : defaultCenter;

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Fit the map to this identifier's records. Reset it when there are none.
  useEffect(() => {
    if (!map) return;

    if (validLocations.length === 0) {
      setSelectedLocation(null);
      map.setCenter(defaultCenter);
      map.setZoom(defaultZoom);
      return;
    }

    if (validLocations.length === 1) {
      map.setCenter({
        lat: validLocations[0].lat,
        lng: validLocations[0].lng,
      });
      map.setZoom(15);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    validLocations.forEach((location) => {
      bounds.extend({ lat: location.lat, lng: location.lng });
    });

    map.fitBounds(bounds, 70);
  }, [map, validLocations]);


  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  const { isLoaded, loadError } = useJsApiLoader({
    id: "geotrack-google-map",
    googleMapsApiKey: apiKey,
  });

  if (loadError) {
    return (
      <div className="flex h-[460px] items-center justify-center bg-slate-50 p-6 text-center">
        <div>
          <p className="font-semibold text-red-600">
            Google Maps could not load.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Check your Maps API key and Maps JavaScript API access.
          </p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex h-[460px] items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Loading Google Maps...</p>
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={latestLocation ? 14 : defaultZoom}
      options={mapOptions}
      onLoad={onLoad}
      onUnmount={onUnmount}
    >
      {validLocations.map((location, index) => {
        const isLatest = index === validLocations.length - 1;

        return (
          <Marker
            key={location.id}
            position={{ lat: location.lat, lng: location.lng }}
            title={isLatest ? "Latest location" : "Previous location"}
            icon={
              isLatest
                ? "https://maps.google.com/mapfiles/ms/icons/blue-dot.png"
                : "https://maps.google.com/mapfiles/ms/icons/red-dot.png"
            }
            onClick={() => setSelectedLocation(location)}
          />
        );
      })}

      {routePath.length > 1 && (
        <Polyline
          path={routePath}
          options={{
            strokeColor: "#2563eb",
            strokeOpacity: 0.85,
            strokeWeight: 4,
          }}
        />
      )}

      {selectedLocation && (
        <InfoWindow
          position={{
            lat: Number(selectedLocation.latitude),
            lng: Number(selectedLocation.longitude),
          }}
          onCloseClick={() => setSelectedLocation(null)}
        >
          <div className="min-w-[190px] p-1 text-sm text-slate-800">
            <p className="font-semibold">
              {selectedLocation.user_identifier}
            </p>
            <p className="mt-2">Latitude: {selectedLocation.latitude}</p>
            <p>Longitude: {selectedLocation.longitude}</p>
            <p>
              Accuracy: {selectedLocation.accuracy ?? "Unavailable"} m
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {new Date(selectedLocation.timestamp).toLocaleString()}
            </p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export default function MapContainer({ locations }: MapContainerProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  if (!apiKey.trim()) {
    return (
      <div className="flex h-[460px] flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <div className="rounded-full bg-blue-100 p-4">
          <span className="text-3xl">📍</span>
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-800">
          Google Maps is ready to configure
        </h3>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Add your Google Maps API key to frontend/.env.local and restart Next.js.
        </p>
        <p className="mt-3 text-xs text-slate-400">
          {locations.length} location records available.
        </p>
      </div>
    );
  }

  return <GoogleMapView locations={locations} />;
}
