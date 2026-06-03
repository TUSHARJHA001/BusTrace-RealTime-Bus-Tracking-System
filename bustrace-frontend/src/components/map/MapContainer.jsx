import { useRef, useEffect } from "react";
import { useMap } from "../../hooks/useMap.js";
import { useBusStore } from "../../store/busStore.js";
import { useSocket } from "../../hooks/useSocket.js";
import LiveBadge from "./LiveBadge.jsx";

export default function MapContainer({ stops = [] }) {
  const containerRef = useRef(null);

  const { liveBuses } = useBusStore();
  const { connected } = useSocket();

  const mapUtils = useMap(containerRef);

  const { map, addOrMoveBusMarker, removeBusMarker, renderStopMarkers } =
    mapUtils;

  const stopsRendered = useRef(false);

  // Render stop markers once when map and stops are ready
  useEffect(() => {
    if (!map.current || stops.length === 0 || stopsRendered.current) return;

    const doRender = () => {
      renderStopMarkers(stops);
      stopsRendered.current = true;
    };

    if (map.current.isStyleLoaded()) {
      doRender();
    } else {
      map.current.once("load", doRender);
    }
  }, [stops, map, renderStopMarkers]);

  // Reset render flag when stops change
  useEffect(() => {
    if (stops.length > 0) {
      stopsRendered.current = false;
    }
  }, [stops.length]);

  // Sync live buses to map markers
  useEffect(() => {
    Object.values(liveBuses).forEach((bus) => {
      if (bus.status === "inactive") {
        removeBusMarker(bus.busId);
      } else {
        addOrMoveBusMarker(bus);
      }
    });
  }, [liveBuses, addOrMoveBusMarker, removeBusMarker]);

  return (
    <div
      className="relative w-full glass rounded-2xl overflow-hidden"
      style={{ height: "400px" }}
    >
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />
      <LiveBadge connected={connected} />
    </div>
  );
}
