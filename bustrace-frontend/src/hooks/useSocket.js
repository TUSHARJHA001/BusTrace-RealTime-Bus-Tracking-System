import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useBusStore } from "../store/busStore.js";

let _socketSingleton = null; // one connection for the whole SPA

export function useSocket() {
  const [connected, setConnected] = useState(
    _socketSingleton?.connected ?? false,
  );
  const { setBusesFromSnapshot, updateBus, removeBus } = useBusStore();
  const handlersAttached = useRef(false);

  useEffect(() => {
    // Reuse existing connection if already created
    if (!_socketSingleton) {
      _socketSingleton = io("/bus", {
        path: "/socket.io",
        transports: ["websocket", "polling"],
      });
    }
    const socket = _socketSingleton;

    if (!handlersAttached.current) {
      socket.on("connect", () => setConnected(true));
      socket.on("disconnect", () => setConnected(false));
      socket.on("bus:snapshot", (buses) => setBusesFromSnapshot(buses));
      socket.on("bus:update", (update) => updateBus(update));
      socket.on("bus:offline", ({ busId }) => removeBus(busId));
      handlersAttached.current = true;
    }

    setConnected(socket.connected);
  }, [setBusesFromSnapshot, updateBus, removeBus]);

  return { connected, socket: _socketSingleton };
}
