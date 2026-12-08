"use client";

import React, { useEffect, useRef } from "react";
import type LType from "leaflet";

interface JourneyMapProps {
  origin: { lat: number; lng: number; label?: string };
  currentPosition: { lat: number; lng: number };
  destination: { lat: number; lng: number; label?: string };
  gpsSource: "gps" | "simulated";
  statusColor?: string;
  heightClass?: string;
}

export function JourneyMap({
  origin,
  currentPosition,
  destination,
  gpsSource,
  statusColor = "#0F766E",
  heightClass = "h-64",
}: JourneyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const studentMarkerRef = useRef<LType.Marker | null>(null);
  const destMarkerRef = useRef<LType.Marker | null>(null);
  const routeLineRef = useRef<LType.Polyline | null>(null);
  const walkedLineRef = useRef<LType.Polyline | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [currentPosition.lat, currentPosition.lng],
        zoom: 15,
        zoomControl: false,
        attributionControl: true,
      });

      L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }
      ).addTo(map);

      const routeLine = L.polyline(
        [
          [origin.lat, origin.lng],
          [destination.lat, destination.lng],
        ],
        {
          color: "#94A3B8",
          weight: 4,
          dashArray: "7 7",
          opacity: 0.85,
        }
      ).addTo(map);

      const walkedLine = L.polyline(
        [
          [origin.lat, origin.lng],
          [currentPosition.lat, currentPosition.lng],
        ],
        {
          color: statusColor,
          weight: 5,
          opacity: 0.95,
        }
      ).addTo(map);

      const destIcon = L.divIcon({
        className: "wwm-dest-icon",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:#1E3A5F;border:3px solid #ffffff;box-shadow:0 4px 10px rgba(0,0,0,0.22);"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;"></div></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const studentIcon = L.divIcon({
        className: "wwm-student-icon",
        html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:32px;height:32px;"><span class="student-pulse-ring" style="position:absolute;width:28px;height:28px;border-radius:9999px;background:${statusColor};opacity:0.4;"></span><span style="position:relative;width:16px;height:16px;border-radius:9999px;background:${statusColor};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.28);"></span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const destMarker = L.marker([destination.lat, destination.lng], {
        icon: destIcon,
      }).addTo(map);

      const studentMarker = L.marker(
        [currentPosition.lat, currentPosition.lng],
        { icon: studentIcon }
      ).addTo(map);

      const bounds = L.latLngBounds([
        [origin.lat, origin.lng],
        [currentPosition.lat, currentPosition.lng],
        [destination.lat, destination.lng],
      ]);
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 16 });

      mapRef.current = map;
      studentMarkerRef.current = studentMarker;
      destMarkerRef.current = destMarker;
      routeLineRef.current = routeLine;
      walkedLineRef.current = walkedLine;
    }

    void initMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // Only initialize once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update marker positions & status colors smoothly
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map) return;

    studentMarkerRef.current?.setLatLng([
      currentPosition.lat,
      currentPosition.lng,
    ]);
    destMarkerRef.current?.setLatLng([destination.lat, destination.lng]);
    routeLineRef.current?.setLatLngs([
      [origin.lat, origin.lng],
      [destination.lat, destination.lng],
    ]);
    walkedLineRef.current?.setLatLngs([
      [origin.lat, origin.lng],
      [currentPosition.lat, currentPosition.lng],
    ]);
    walkedLineRef.current?.setStyle({ color: statusColor });

    const studentIcon = L.divIcon({
      className: "wwm-student-icon",
      html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:32px;height:32px;"><span class="student-pulse-ring" style="position:absolute;width:28px;height:28px;border-radius:9999px;background:${statusColor};opacity:0.4;"></span><span style="position:relative;width:16px;height:16px;border-radius:9999px;background:${statusColor};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.28);"></span></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    studentMarkerRef.current?.setIcon(studentIcon);
  }, [origin, currentPosition, destination, statusColor]);

  return (
    <div className={`relative w-full overflow-hidden bg-[#EAEFF5] ${heightClass}`}>
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-7 left-3 z-[400] flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#1C1F26] shadow-sm backdrop-blur-xs">
        <span
          className="h-2 w-2 rounded-full"
          style={{
            backgroundColor: gpsSource === "gps" ? "#1BA672" : "#0F766E",
          }}
        />
        {gpsSource === "gps" ? "Live Phone GPS" : "Simulated Walk Route"}
      </div>
    </div>
  );
}
