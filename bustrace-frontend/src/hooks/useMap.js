import { useEffect, useRef, useCallback, useMemo } from "react";
import mapboxgl from "mapbox-gl";

const MAP_DEFAULT_CENTER = [77.209, 28.6139];
const MAP_DEFAULT_ZOOM = 11;

export function useMap(containerRef) {
  const mapRef = useRef(null);
  const markersRef = useRef({}); // busId -> Marker
  const stopMarkersRef = useRef([]);
  const routeLineRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;
    console.log("Mapbox Token:", import.meta.env.VITE_MAPBOX_TOKEN);

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: MAP_DEFAULT_CENTER,
      zoom: MAP_DEFAULT_ZOOM,
    });

    map.addControl(new mapboxgl.NavigationControl(), "top-left");
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [containerRef]);

  const flyTo = useCallback((lat, lng, zoom = 14) => {
    mapRef.current?.flyTo({
      center: [lng, lat],
      zoom,
      duration: 900,
      essential: true,
    });
  }, []);

  const addOrMoveBusMarker = useCallback((bus) => {
    if (!mapRef.current || !bus.lat || !bus.lng) return;

    const crowdClass =
      bus.crowdLevel === "red"
        ? "crowd-red"
        : bus.crowdLevel === "yellow"
          ? "crowd-yellow"
          : "";

    if (markersRef.current[bus.busId]) {
      markersRef.current[bus.busId].setLngLat([bus.lng, bus.lat]);
      const el = markersRef.current[bus.busId].getElement();
      el.className = `bus-marker ${crowdClass}`;
    } else {
      const el = document.createElement("div");
      el.className = `bus-marker ${crowdClass}`;
      el.innerHTML = "🚌";
      el.title = bus.busId;

      const popup = new mapboxgl.Popup({ offset: 16, closeButton: false })
        .setHTML(`
        <div style="font-size:11px;color:#2bef88;font-weight:700;margin-bottom:2px">${bus.busId}</div>
        <div style="font-size:11px;color:#9ca3af">Seats: ${bus.seatsAvailable ?? "—"}</div>
        <div style="font-size:11px;color:#9ca3af">Speed: ${bus.speed ?? "—"} km/h</div>
      `);

      el.addEventListener("mouseenter", () => popup.addTo(mapRef.current));
      el.addEventListener("mouseleave", () => popup.remove());

      markersRef.current[bus.busId] = new mapboxgl.Marker({ element: el })
        .setLngLat([bus.lng, bus.lat])
        .addTo(mapRef.current);
    }
  }, []);

  const removeBusMarker = useCallback((busId) => {
    if (markersRef.current[busId]) {
      markersRef.current[busId].remove();
      delete markersRef.current[busId];
    }
  }, []);

  const renderStopMarkers = useCallback((stops) => {
    if (!mapRef.current) return;
    stopMarkersRef.current.forEach((m) => m.remove());
    stopMarkersRef.current = [];

    stops.forEach((stop) => {
      if (!stop.lat || !stop.lng) return;
      const el = document.createElement("div");
      el.className = "stop-marker";
      el.title = stop.name;

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([stop.lng, stop.lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 10, closeButton: false }).setHTML(`
            <div style="font-size:11px;color:#2bef88;font-weight:700;margin-bottom:2px">${stop.stopId}</div>
            <div style="font-size:12px;color:#eee">${stop.name}</div>
            ${stop.landmark ? `<div style="font-size:11px;color:#9ca3af;margin-top:2px">${stop.landmark}</div>` : ""}
          `),
        )
        .addTo(mapRef.current);

      stopMarkersRef.current.push(marker);
    });
  }, []);

  const drawRouteLine = useCallback((srcStop, dstStop) => {
    if (!mapRef.current) return;
    clearRouteLine();

    const coords = [srcStop, dstStop]
      .filter((s) => s?.lat && s?.lng)
      .map((s) => [s.lng, s.lat]);

    if (coords.length < 2) return;

    const map = mapRef.current;
    const id = "route-line";
    routeLineRef.current = id;

    const addLayer = () => {
      if (map.getSource(id)) {
        map.removeLayer(id);
        map.removeSource(id);
      }
      map.addSource(id, {
        type: "geojson",
        data: {
          type: "Feature",
          geometry: { type: "LineString", coordinates: coords },
        },
      });
      map.addLayer({
        id,
        type: "line",
        source: id,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#00d166",
          "line-width": 3,
          "line-opacity": 0.75,
          "line-dasharray": [2, 2],
        },
      });
      const bounds = coords.reduce(
        (b, c) => b.extend(c),
        new mapboxgl.LngLatBounds(coords[0], coords[0]),
      );
      map.fitBounds(bounds, { padding: 60, duration: 800 });
    };

    if (map.isStyleLoaded()) addLayer();
    else map.once("load", addLayer);
  }, []);

  const clearRouteLine = useCallback(() => {
    const map = mapRef.current;
    if (!map || !routeLineRef.current) return;
    const id = routeLineRef.current;
    if (map.getLayer(id)) map.removeLayer(id);
    if (map.getSource(id)) map.removeSource(id);
    routeLineRef.current = null;
  }, []);

  return useMemo(
    () => ({
      map: mapRef,
      flyTo,
      addOrMoveBusMarker,
      removeBusMarker,
      renderStopMarkers,
      drawRouteLine,
      clearRouteLine,
    }),
    [
      flyTo,
      addOrMoveBusMarker,
      removeBusMarker,
      renderStopMarkers,
      drawRouteLine,
      clearRouteLine,
    ],
  );
}
