import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { routeService } from "../../services/routeService.js";
import { useBusStore } from "../../store/busStore.js";
import RouteSearchForm from "../../components/route/RouteSearchForm.jsx";
import ResultsList from "../../components/route/ResultsList.jsx";
import MapContainer from "../../components/map/MapContainer.jsx";
import BusDetailModal from "../../components/bus/BusDetailModal.jsx";
import ReviewModal from "../../components/review/ReviewModal.jsx";
import StatsRow from "../../components/ui/StatsRow.jsx";

export default function RouteSearch() {
  const { stops, setStops, activeBusCount } = useBusStore();
  const [results, setResults] = useState(null); // null = no search yet
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedBus, setSelectedBus] = useState(null);
  const [reviewBusId, setReviewBusId] = useState(null);
  const [mapUtils, setMapUtils] = useState(null);

  useEffect(() => {
    if (stops.length > 0) return;
    routeService
      .getAllStops()
      .then((r) => {
        if (r.success) setStops(r.data);
      })
      .catch(() => {});
  }, [stops.length, setStops]);

  const handleSearch = useCallback(
    async ({ srcStop, dstStop }) => {
      setLoading(true);
      setError("");
      setResults(null);
      try {
        const res = await routeService.searchRoutes({
          srcLat: srcStop.lat,
          srcLng: srcStop.lng,
          dstLat: dstStop.lat,
          dstLng: dstStop.lng,
        });
        if (res.success) {
          setResults(res.data);
          if (res.data.length > 0 && mapUtils) {
            const first = res.data[0];
            if (first.srcStop && first.dstStop) {
              mapUtils.drawRouteLine(first.srcStop, first.dstStop);
            }
          }
        }
      } catch (err) {
        setError(
          err.message || "Failed to search routes. Is the server running?",
        );
      } finally {
        setLoading(false);
      }
    },
    [mapUtils],
  );

  const handleSelectBus = (bus) => {
    setSelectedBus(bus);
    if (mapUtils && bus.currentLocation?.lat) {
      mapUtils.flyTo(bus.currentLocation.lat, bus.currentLocation.lng, 14);
    }
  };

  const handleClear = () => {
    setResults(null);
    setError("");
    mapUtils?.clearRouteLine?.();
  };

  const handleMapReady = useCallback((utils) => setMapUtils(utils), []);

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* ── Left panel ── */}
      <div className="w-full lg:w-[420px] flex-shrink-0 flex flex-col gap-4">
        <RouteSearchForm
          stops={stops}
          onSearch={handleSearch}
          loading={loading}
        />
        <StatsRow activeBuses={activeBusCount} stopCount={stops.length} />

        {(results !== null || loading || error) && (
          <ResultsList
            results={results}
            loading={loading}
            error={error}
            onSelectBus={handleSelectBus}
            onClear={handleClear}
          />
        )}
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex flex-col gap-4">
        <MapContainer stops={stops} onMapUtils={handleMapReady} />

        {results?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-xl p-4"
          >
            <div className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2">
              Route on map
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-brand-400 font-mono">
                {results[0]?.srcStop?.name}
              </span>
              <span className="flex-1 border-t border-dashed border-gray-700 mx-2" />
              <span className="text-red-400 font-mono">
                {results[0]?.dstStop?.name}
              </span>
            </div>
          </motion.div>
        )}
      </div>

      {selectedBus && (
        <BusDetailModal
          bus={selectedBus}
          onClose={() => setSelectedBus(null)}
          onWriteReview={(id) => {
            setSelectedBus(null);
            setReviewBusId(id);
          }}
        />
      )}
      {reviewBusId && (
        <ReviewModal busId={reviewBusId} onClose={() => setReviewBusId(null)} />
      )}
    </div>
  );
}
