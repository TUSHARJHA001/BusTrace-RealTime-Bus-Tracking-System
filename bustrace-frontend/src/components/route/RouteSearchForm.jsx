import { useState } from "react";
import { ArrowUpDown, MapPin } from "lucide-react";
import StopAutocomplete from "./StopAutocomplete.jsx";
import Button from "../ui/Button.jsx";
import { getCurrentPosition } from "../../utils/helpers.js";
import { toast } from "sonner";

export default function RouteSearchForm({ stops, onSearch, loading }) {
  const [srcStop, setSrcStop] = useState(null);
  const [dstStop, setDstStop] = useState(null);
  const [srcValue, setSrcValue] = useState("");
  const [dstValue, setDstValue] = useState("");

  const swap = () => {
    setSrcStop(dstStop);
    setDstStop(srcStop);
    setSrcValue(dstValue);
    setDstValue(srcValue);
  };

  const handleSearch = () => {
    if (!srcStop) {
      toast.error("Please select a source stop");
      return;
    }
    if (!dstStop) {
      toast.error("Please select a destination stop");
      return;
    }
    if (srcStop.stopId === dstStop.stopId) {
      toast.error("Source and destination cannot be the same");
      return;
    }
    onSearch({ srcStop, dstStop });
  };

  const handleMyLocation = async () => {
    try {
      const pos = await getCurrentPosition();
      toast.success("Location obtained — map centered");
      onSearch?.({
        type: "location",
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      });
    } catch {
      toast.error("Could not get your location");
    }
  };

  return (
    <div className="glass rounded-2xl p-5">
      <h2 className="font-mono text-brand-400 text-sm font-bold tracking-widest uppercase mb-4">
        Find Your Bus
      </h2>

      <div className="mb-3">
        <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-1 block">
          From
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-500 text-lg z-10">
            ◉
          </span>
          <div className="pl-8 pr-8">
            <StopAutocomplete
              placeholder="Source location..."
              stops={stops}
              value={srcValue}
              onSelect={(stop) => {
                setSrcStop(stop);
                setSrcValue(stop?.name || "");
              }}
            />
          </div>
          <button
            onClick={handleMyLocation}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-300 text-sm z-10"
            title="Use my location"
          >
            <MapPin size={16} />
          </button>
        </div>
      </div>

      <div className="flex justify-center mb-3">
        <button
          onClick={swap}
          className="w-8 h-8 rounded-full bg-surface-600 border border-surface-500 flex items-center justify-center text-brand-400 hover:bg-surface-500 transition-colors"
        >
          <ArrowUpDown size={14} />
        </button>
      </div>

      <div className="mb-4">
        <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-1 block">
          To
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-red-400 text-lg z-10">
            ◉
          </span>
          <div className="pl-8">
            <StopAutocomplete
              placeholder="Destination..."
              stops={stops}
              value={dstValue}
              onSelect={(stop) => {
                setDstStop(stop);
                setDstValue(stop?.name || "");
              }}
            />
          </div>
        </div>
      </div>

      <Button
        variant="primary"
        size="lg"
        onClick={handleSearch}
        loading={loading}
      >
        {loading ? "SEARCHING..." : "SEARCH BUSES →"}
      </Button>
    </div>
  );
}
