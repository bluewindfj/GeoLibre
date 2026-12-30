import { useAppStore } from "@geolibre/core";
import { useEffect, useRef } from "react";

/**
 * Automatically loads the Drive-enriched China Administrative Divisions dark-tech
 * basemap when the app boots into an empty workspace with no URL project/data
 * deep links, so users immediately land on a rich, styled map rather than an
 * empty globe.
 */
export function useChinaDefaultBoot(): void {
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    if (
      params.has("project") ||
      params.has("data") ||
      params.has("url") ||
      params.has("stac") ||
      params.has("tool")
    ) {
      return;
    }

    // Wait briefly so any restored project state finishes hydrating first.
    const timer = window.setTimeout(() => {
      if (useAppStore.getState().layers.length > 0) return;
      void import("../lib/quick-scenes")
        .then((mod) => mod.loadChinaAdminBasemap(false))
        .catch((err) => {
          console.warn("[GeoLibre] auto-load China basemap skipped:", err);
        });
    }, 350);

    return () => window.clearTimeout(timer);
  }, []);
}
