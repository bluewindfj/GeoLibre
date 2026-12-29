import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { useAppStore } from "../packages/core/src/store";
import {
  DEFAULT_UI_PROFILE_SETTINGS,
  useDesktopSettingsStore,
} from "../apps/geolibre-desktop/src/hooks/useDesktopSettings";
import {
  WORKSPACE_MODES,
  applyWorkspaceMode,
  getWorkspaceModeDefinition,
} from "../apps/geolibre-desktop/src/lib/workspace-modes";

describe("dual-engine workspace modes", () => {
  beforeEach(() => {
    useAppStore.getState().setPrimaryRenderer("maplibre");
    const current = useDesktopSettingsStore.getState().desktopSettings;
    useDesktopSettingsStore.getState().setDesktopSettings({
      ...current,
      uiProfile: { ...DEFAULT_UI_PROFILE_SETTINGS },
    });
  });

  it("defines gis-workbench (maplibre) and digital-twin (cesium)", () => {
    const ids = WORKSPACE_MODES.map((m) => m.id);
    assert.ok(ids.includes("gis-workbench"));
    assert.ok(ids.includes("digital-twin"));
    assert.equal(getWorkspaceModeDefinition("gis-workbench").recommendedRenderer, "maplibre");
    assert.equal(getWorkspaceModeDefinition("digital-twin").recommendedRenderer, "cesium");
  });

  it("switches primaryRenderer between Cesium and MapLibre when applying modes", () => {
    const switchedToTwin = applyWorkspaceMode("digital-twin", [], { applyLayout: false });
    assert.equal(switchedToTwin, true);
    assert.equal(useAppStore.getState().primaryRenderer, "cesium");

    const switchedToGis = applyWorkspaceMode("gis-workbench", [], { applyLayout: false });
    assert.equal(switchedToGis, true);
    assert.equal(useAppStore.getState().primaryRenderer, "maplibre");
  });

  it("respects applyRenderer: false and locked UI profile", () => {
    useAppStore.getState().setPrimaryRenderer("maplibre");
    applyWorkspaceMode("digital-twin", [], { applyLayout: false, applyRenderer: false });
    assert.equal(useAppStore.getState().primaryRenderer, "maplibre");

    const current = useDesktopSettingsStore.getState().desktopSettings;
    useDesktopSettingsStore.getState().setDesktopSettings({
      ...current,
      uiProfile: { ...current.uiProfile, locked: true },
    });
    const blocked = applyWorkspaceMode("digital-twin", [], { applyLayout: false });
    assert.equal(blocked, false);
    assert.equal(useAppStore.getState().primaryRenderer, "maplibre");
  });
});
