"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Marker, Circle, LayerGroup } from "leaflet";
import type { Comp, CompCandidate, Coords } from "@/lib/types";

interface Props {
  subject: { coords: Coords; address: string } | null;
  comps: Comp[];
  candidate: CompCandidate | null;
  radiusMiles: number;
  onMarkerClick?: (compId: string) => void;
}

export default function CompMap({
  subject,
  comps,
  candidate,
  radiusMiles,
  onMarkerClick,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const subjectMarkerRef = useRef<Marker | null>(null);
  const radiusCircleRef = useRef<Circle | null>(null);
  const compsLayerRef = useRef<LayerGroup | null>(null);
  const candidateMarkerRef = useRef<Marker | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current || mapRef.current) return;
      const map = L.map(containerRef.current, {
        zoomControl: true,
        attributionControl: true,
      }).setView([39.5, -98.35], 4);
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        },
      ).addTo(map);
      compsLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    (async () => {
      const L = (await import("leaflet")).default;
      subjectMarkerRef.current?.remove();
      radiusCircleRef.current?.remove();
      subjectMarkerRef.current = null;
      radiusCircleRef.current = null;
      if (!subject) return;
      const icon = L.divIcon({
        className: "",
        html: `<div style="width:18px;height:18px;border-radius:50%;background:#22d3ee;border:3px solid #0f172a;box-shadow:0 0 0 2px #22d3ee"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      subjectMarkerRef.current = L.marker(
        [subject.coords.lat, subject.coords.lng],
        { icon, title: subject.address },
      ).addTo(map);
      radiusCircleRef.current = L.circle(
        [subject.coords.lat, subject.coords.lng],
        {
          radius: radiusMiles * 1609.34,
          color: "#22d3ee",
          weight: 1,
          fillColor: "#22d3ee",
          fillOpacity: 0.05,
        },
      ).addTo(map);
      map.fitBounds(radiusCircleRef.current.getBounds(), { padding: [20, 20] });
    })();
  }, [subject, radiusMiles]);

  useEffect(() => {
    const map = mapRef.current;
    const group = compsLayerRef.current;
    if (!map || !group) return;
    (async () => {
      const L = (await import("leaflet")).default;
      group.clearLayers();
      for (const comp of comps) {
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:14px;height:14px;border-radius:50%;background:#f59e0b;border:2px solid #0f172a"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        const m = L.marker([comp.coords.lat, comp.coords.lng], {
          icon,
          title: comp.name,
        }).addTo(group);
        m.bindTooltip(
          `<strong>${escapeHtml(comp.name)}</strong><br/>${escapeHtml(
            comp.address || "—",
          )}<br/>${comp.distanceMiles.toFixed(2)} mi`,
        );
        if (onMarkerClick) m.on("click", () => onMarkerClick(comp.id));
      }
    })();
  }, [comps, onMarkerClick]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    (async () => {
      const L = (await import("leaflet")).default;
      candidateMarkerRef.current?.remove();
      candidateMarkerRef.current = null;
      if (!candidate) return;
      const icon = L.divIcon({
        className: "",
        html: `<div style="width:22px;height:22px;border-radius:50%;background:#ec4899;border:3px solid #0f172a;animation:rentcomps-pulse 1.4s ease-out infinite"></div><style>@keyframes rentcomps-pulse{0%{box-shadow:0 0 0 0 rgba(236,72,153,.6)}70%{box-shadow:0 0 0 18px rgba(236,72,153,0)}100%{box-shadow:0 0 0 0 rgba(236,72,153,0)}}</style>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      candidateMarkerRef.current = L.marker(
        [candidate.coords.lat, candidate.coords.lng],
        { icon, title: candidate.name, zIndexOffset: 1000 },
      ).addTo(map);
      map.panTo([candidate.coords.lat, candidate.coords.lng], {
        animate: true,
      });
    })();
  }, [candidate]);

  return <div ref={containerRef} className="h-full w-full" />;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
