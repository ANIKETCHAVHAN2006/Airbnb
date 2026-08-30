import React, {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Plus, Minus, Locate, Navigation } from "lucide-react";

// Set MapLibre worker URL if not set
if (typeof window !== "undefined" && !maplibregl.getWorkerUrl()) {
  maplibregl.setWorkerUrl(
    `https://unpkg.com/maplibre-gl@${maplibregl.getVersion()}/dist/maplibre-gl-worker.mjs`
  );
}

const defaultStyles = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  voyager: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
};

const MapContext = createContext(null);

export function useMap() {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error("useMap must be used within a Map component");
  }
  return context;
}

export const Map = forwardRef(function Map(
  {
    children,
    className = "",
    theme = "light",
    center = [77.209, 28.6139],
    zoom = 13,
    pitch = 0,
    bearing = 0,
    style,
    loading = false,
    ...props
  },
  ref
) {
  const containerRef = useRef(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const styleUrl = style || (theme === "dark" ? defaultStyles.dark : defaultStyles.light);

  useImperativeHandle(ref, () => mapInstance, [mapInstance]);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: center,
      zoom: zoom,
      pitch: pitch,
      bearing: bearing,
      attributionControl: { compact: true },
      ...props,
    });

    const handleLoad = () => setIsLoaded(true);
    map.on("load", handleLoad);

    setMapInstance(map);

    return () => {
      map.off("load", handleLoad);
      map.remove();
      setMapInstance(null);
      setIsLoaded(false);
    };
  }, []);

  // Sync center & zoom when updated
  useEffect(() => {
    if (!mapInstance || !isLoaded) return;
    mapInstance.flyTo({ center, zoom, duration: 1200 });
  }, [center[0], center[1], zoom, mapInstance, isLoaded]);

  const contextValue = useMemo(
    () => ({
      map: mapInstance,
      isLoaded,
    }),
    [mapInstance, isLoaded]
  );

  return (
    <MapContext.Provider value={contextValue}>
      <div ref={containerRef} className={`relative w-full h-full rounded-2xl overflow-hidden shadow-inner ${className}`}>
        {(!isLoaded || loading) && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-semibold text-gray-700">Loading Map...</span>
          </div>
        )}
        {mapInstance && children}
      </div>
    </MapContext.Provider>
  );
});

export function MapMarker({ longitude, latitude, children, onClick }) {
  const { map } = useMap();
  const markerRef = useRef(null);
  const elRef = useRef(document.createElement("div"));

  useEffect(() => {
    if (!map) return;

    const marker = new maplibregl.Marker({
      element: elRef.current,
    })
      .setLngLat([longitude, latitude])
      .addTo(map);

    markerRef.current = marker;

    return () => {
      marker.remove();
    };
  }, [map, longitude, latitude]);

  return createPortal(
    <div onClick={onClick} className="cursor-pointer transition-transform hover:scale-110">
      {children}
    </div>,
    elRef.current
  );
}

export function MapPopup({ longitude, latitude, children, closeButton = true, onClose }) {
  const { map } = useMap();
  const popupRef = useRef(null);
  const elRef = useRef(document.createElement("div"));

  useEffect(() => {
    if (!map) return;

    const popup = new maplibregl.Popup({
      closeButton,
      closeOnClick: false,
      maxWidth: "320px",
      offset: 30,
    })
      .setLngLat([longitude, latitude])
      .setDOMContent(elRef.current)
      .addTo(map);

    if (onClose) {
      popup.on("close", onClose);
    }

    popupRef.current = popup;

    return () => {
      popup.remove();
    };
  }, [map, longitude, latitude, closeButton]);

  return createPortal(<div className="p-2 font-sans text-gray-900">{children}</div>, elRef.current);
}

export function MapControls({ position = "bottom-right" }) {
  const { map } = useMap();

  const posClasses = {
    "top-left": "top-4 left-4",
    "top-right": "top-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "bottom-right": "bottom-4 right-4",
  }[position] || "bottom-4 right-4";

  const handleZoomIn = () => map?.zoomIn();
  const handleZoomOut = () => map?.zoomOut();
  const handleReset = () => map?.resetNorthPitch();

  return (
    <div className={`absolute ${posClasses} z-10 flex flex-col gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-xl shadow-lg border border-gray-200/80`}>
      <button
        type="button"
        onClick={handleZoomIn}
        className="p-2 hover:bg-gray-100 active:bg-gray-200 rounded-lg text-gray-700 transition"
        title="Zoom In"
      >
        <Plus className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={handleZoomOut}
        className="p-2 hover:bg-gray-100 active:bg-gray-200 rounded-lg text-gray-700 transition"
        title="Zoom Out"
      >
        <Minus className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={handleReset}
        className="p-2 hover:bg-gray-100 active:bg-gray-200 rounded-lg text-gray-700 transition"
        title="Reset North"
      >
        <Navigation className="w-4 h-4" />
      </button>
    </div>
  );
}
