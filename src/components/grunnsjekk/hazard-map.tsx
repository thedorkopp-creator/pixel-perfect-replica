import "maplibre-gl/dist/maplibre-gl.css";

import { Box, Minus, Plus } from "lucide-react";
import { AttributionControl, Map as MapLibreMap, Marker, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { HAZARDS, wmsTileUrl, type LayerState, type SelectedPlace } from "@/lib/hazards";
import { cn } from "@/lib/utils";

const BASE_STYLE = "https://tiles.openfreemap.org/styles/positron";
const AERIAL_TILES =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const OSLO: [number, number] = [10.7522, 59.9139];
const AERIAL_LAYER = "flyfoto";
const BUILDINGS_LAYER = "bygninger-3d";
// Map paint values are drawn by the map engine and cannot read CSS tokens.
const BUILDING_COLOR = "#dfe5e3";

type Basemap = "kart" | "flyfoto";

interface HazardMapProps {
  layers: LayerState;
  selected: SelectedPlace | null;
}

function MapButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...(pressed === undefined ? {} : { "aria-pressed": pressed })}
      onClick={onClick}
      className={cn(
        "flex size-11 items-center justify-center border-b border-border transition-colors last:border-b-0 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
        pressed ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

export default function HazardMap({ layers, selected }: HazardMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [basemap, setBasemap] = useState<Basemap>("kart");
  const [tilted, setTilted] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setWorkerUrl(workerUrl);
    const map = new MapLibreMap({
      container,
      style: BASE_STYLE,
      center: OSLO,
      zoom: 12,
      maxPitch: 70,
      attributionControl: false,
    });
    map.addControl(new AttributionControl({ compact: true }), "bottom-left");
    mapRef.current = map;

    map.on("load", () => {
      if (map.getSource("openmaptiles")) {
        map.addLayer({
          id: BUILDINGS_LAYER,
          type: "fill-extrusion",
          source: "openmaptiles",
          "source-layer": "building",
          minzoom: 14,
          layout: { visibility: "none" },
          paint: {
            "fill-extrusion-color": BUILDING_COLOR,
            "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
            "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
            "fill-extrusion-opacity": 0.9,
          },
        });
      }

      map.addSource(AERIAL_LAYER, {
        type: "raster",
        tiles: [AERIAL_TILES],
        tileSize: 256,
        maxzoom: 19,
        attribution: "Flyfoto © Esri, Maxar, Earthstar Geographics",
      });
      map.addLayer({
        id: AERIAL_LAYER,
        type: "raster",
        source: AERIAL_LAYER,
        layout: { visibility: "none" },
      });

      for (const hazard of HAZARDS) {
        map.addSource(hazard.id, {
          type: "raster",
          tiles: [wmsTileUrl(hazard)],
          tileSize: 256,
        });
        map.addLayer({
          id: hazard.id,
          type: "raster",
          source: hazard.id,
          layout: { visibility: "none" },
          paint: { "raster-opacity": 0.65 },
        });
      }
      setReady(true);
    });

    return () => {
      markerRef.current = null;
      mapRef.current = null;
      setReady(false);
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    for (const hazard of HAZARDS) {
      map.setLayoutProperty(hazard.id, "visibility", layers[hazard.id] ? "visible" : "none");
    }
  }, [layers, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setLayoutProperty(AERIAL_LAYER, "visibility", basemap === "flyfoto" ? "visible" : "none");
  }, [basemap, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (map.getLayer(BUILDINGS_LAYER)) {
      map.setLayoutProperty(BUILDINGS_LAYER, "visibility", tilted ? "visible" : "none");
    }
    map.easeTo({ pitch: tilted ? 60 : 0, duration: 700 });
  }, [tilted, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selected) return;
    const position: [number, number] = [selected.lon, selected.lat];
    if (markerRef.current) {
      markerRef.current.setLngLat(position);
    } else {
      const element = document.createElement("div");
      element.className = "gs-marker";
      // The map library moves this element with a transform, so the pin shape sits on a child.
      element.append(document.createElement("span"));
      element.setAttribute("role", "img");
      element.setAttribute("aria-label", "Valgt adresse");
      markerRef.current = new Marker({ element, anchor: "bottom" }).setLngLat(position).addTo(map);
    }
    map.flyTo({ center: position, zoom: 16, speed: 1.4, essential: true });
  }, [selected]);

  return (
    <div className="relative size-full bg-secondary">
      <div ref={containerRef} className="size-full" data-testid="map" data-ready={ready} />

      <div
        role="group"
        aria-label="Karttype"
        className="absolute right-3 top-19 z-10 flex overflow-hidden rounded-md border border-border bg-card p-1 shadow-float lg:right-4 lg:top-4"
      >
        {(["kart", "flyfoto"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={basemap === option}
            onClick={() => setBasemap(option)}
            className={cn(
              "h-9 min-w-20 rounded-sm px-3 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
              basemap === option
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option === "kart" ? "Kart" : "Flyfoto"}
          </button>
        ))}
      </div>

      <div className="absolute bottom-10 right-3 z-10 flex flex-col overflow-hidden rounded-md border border-border shadow-float lg:right-4">
        <MapButton label="Zoom inn" onClick={() => mapRef.current?.zoomIn()}>
          <Plus className="size-5" aria-hidden="true" />
        </MapButton>
        <MapButton label="Zoom ut" onClick={() => mapRef.current?.zoomOut()}>
          <Minus className="size-5" aria-hidden="true" />
        </MapButton>
        <MapButton label="3D-visning" pressed={tilted} onClick={() => setTilted((value) => !value)}>
          <Box className="size-5" aria-hidden="true" />
        </MapButton>
      </div>
    </div>
  );
}
