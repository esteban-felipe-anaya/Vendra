"use client";
import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapPoint {
  lat: number;
  lng: number;
  label?: string;
}

function icon(color: string, glyph: string) {
  return L.divIcon({
    className: "vendra-marker",
    html: `<div style="background:${color};width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);display:grid;place-items:center"><span style="transform:rotate(45deg);font-size:14px">${glyph}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 28],
    popupAnchor: [0, -28],
  });
}

function FitBounds({ points }: { points: MapPoint[] }) {
  const map = useMap();
  useEffect(() => {
    const valid = points.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
    if (valid.length === 0) return;
    if (valid.length === 1) {
      map.setView([valid[0].lat, valid[0].lng], 14);
    } else {
      map.fitBounds(valid.map((p) => [p.lat, p.lng]) as [number, number][], { padding: [40, 40] });
    }
  }, [map, points]);
  return null;
}

/**
 * Live delivery map. Plots pickup, dropoff and the (moving) courier marker. The parent feeds
 * `courier` from realtime updates so the marker tracks the courier in real time.
 */
export default function LiveMap({
  pickup,
  dropoff,
  courier,
}: {
  pickup?: MapPoint | null;
  dropoff?: MapPoint | null;
  courier?: MapPoint | null;
}) {
  const points = useMemo(
    () => [pickup, dropoff, courier].filter((p): p is MapPoint => !!p),
    [pickup, dropoff, courier],
  );

  const center: [number, number] = courier
    ? [courier.lat, courier.lng]
    : dropoff
      ? [dropoff.lat, dropoff.lng]
      : pickup
        ? [pickup.lat, pickup.lng]
        : [0, 0];

  if (points.length === 0) {
    return null;
  }

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: 320, width: "100%", borderRadius: 12 }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {pickup && (
        <Marker position={[pickup.lat, pickup.lng]} icon={icon("#64748B", "📦")}>
          <Popup>{pickup.label ?? "Pickup"}</Popup>
        </Marker>
      )}
      {dropoff && (
        <Marker position={[dropoff.lat, dropoff.lng]} icon={icon("#5A31F4", "🏠")}>
          <Popup>{dropoff.label ?? "Delivery address"}</Popup>
        </Marker>
      )}
      {courier && (
        <Marker position={[courier.lat, courier.lng]} icon={icon("#10B981", "🛵")}>
          <Popup>{courier.label ?? "Courier"}</Popup>
        </Marker>
      )}
      <FitBounds points={points} />
    </MapContainer>
  );
}
