import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

function highlight(text, query) {
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <span className="text-brand-400">
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </span>
  );
}

export default function StopAutocomplete({
  placeholder,
  stops,
  value,
  onSelect,
  accentColor = "text-brand-500",
}) {
  const [query, setQuery] = useState(value || "");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (value !== undefined) setQuery(value);
  }, [value]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered =
    query.length >= 1
      ? stops
          .filter(
            (s) =>
              s.name.toLowerCase().includes(query.toLowerCase()) ||
              (s.landmark || "").toLowerCase().includes(query.toLowerCase()),
          )
          .slice(0, 6)
      : [];

  const handleChange = (e) => {
    setQuery(e.target.value);
    setOpen(true);
    if (!e.target.value) onSelect(null);
  };

  const handleSelect = (stop) => {
    setQuery(stop.name);
    setOpen(false);
    onSelect(stop);
  };

  return (
    <div ref={ref} className="relative">
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={handleChange}
        onFocus={() => query.length >= 1 && setOpen(true)}
        className="w-full bg-surface-700 text-white text-sm rounded-xl pl-9 pr-4 py-3 border border-surface-500 placeholder-gray-600 transition-all"
      />
      <AnimatePresence>
        {open && filtered.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-1 glass-light rounded-xl overflow-hidden z-20"
          >
            {filtered.map((stop) => (
              <div
                key={stop.stopId}
                onMouseDown={() => handleSelect(stop)}
                className="px-4 py-3 cursor-pointer hover:bg-surface-600 transition-colors border-b border-surface-700 last:border-0 flex items-center justify-between group"
              >
                <div>
                  <div className="text-sm text-white font-medium">
                    {highlight(stop.name, query)}
                  </div>
                  {stop.landmark && (
                    <div className="text-xs text-gray-500 mt-0.5">
                      {stop.landmark}
                    </div>
                  )}
                </div>
                <div
                  className={`text-xs ${accentColor} opacity-0 group-hover:opacity-100 transition-opacity font-mono`}
                >
                  {stop.stopId}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
