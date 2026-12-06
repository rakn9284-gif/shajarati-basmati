"use client";

import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { SKIKDA_CENTER } from "@/lib/geo";

const pickerPin = L.divIcon({
  className: "hamalati-pin",
  html: `<div class="hamalati-pin__marker"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-5.4-7-11a7 7 0 0 1 14 0c0 5.6-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg></div>`,
  iconSize: [36, 42],
  iconAnchor: [18, 42],
});

function ClickToMove({
  onPick,
}: {
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(event) {
      // Leaflet always reports latitude first, longitude second.
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function FollowPosition({ position }: { position: [number, number] | null }) {
  const map = useMap();
  const lat = position?.[0];
  const lng = position?.[1];

  useEffect(() => {
    if (lat == null || lng == null) return;
    const target = L.latLng(lat, lng);
    // Only move the viewport when the pin is out of view, so dragging the
    // marker or clicking the map never fights the user's pan/zoom.
    if (!map.getBounds().contains(target)) {
      map.setView(target, Math.max(map.getZoom(), 14), { animate: true });
    }
  }, [map, lat, lng]);

  return null;
}

export interface LocationPickerMapProps {
  /** Current latitude, or `null` when the form has no valid value yet. */
  lat: number | null;
  /** Current longitude, or `null` when the form has no valid value yet. */
  lng: number | null;
  /** Called with `[lat, lng]` (Leaflet order) after a click or marker drag. */
  onChange: (lat: number, lng: number) => void;
  /** Optional fallback centre when no valid pin exists (e.g. municipality). */
  center?: [number, number];
  className?: string;
}

/**
 * Interactive Leaflet picker: click anywhere or drag the pin to set the exact
 * site coordinates. The parent owns the values so they persist verbatim.
 */
export default function LocationPickerMap({
  lat,
  lng,
  onChange,
  center,
  className,
}: LocationPickerMapProps) {
  const position: [number, number] | null =
    lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng)
      ? [lat, lng]
      : null;
  const initialCenter = position ?? center ?? SKIKDA_CENTER;

  return (
    <MapContainer
      center={initialCenter}
      zoom={position ? 15 : 11}
      scrollWheelZoom
      className={className ?? "size-full"}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <ClickToMove onPick={onChange} />
      <FollowPosition position={position} />
      {position && (
        <Marker
          position={position}
          icon={pickerPin}
          draggable
          eventHandlers={{
            dragend: (event) => {
              const next = event.target.getLatLng();
              onChange(next.lat, next.lng);
            },
          }}
        />
      )}
    </MapContainer>
  );
}
