import { DEFAULT_LAYER_STYLE, useAppStore, type GeoLibreLayer } from "@geolibre/core";
import type { FeatureCollection } from "geojson";

export interface Quick3DScenePreset {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly kind: "china-basemap" | "china-3d" | "3d-tiles" | "3d-mesh-i3s" | "gaussian-splat";
  readonly badge: string;
  readonly url?: string;
  readonly altitudeOffset?: number;
  readonly qualityFactor?: number;
  readonly view?: {
    center: [number, number];
    zoom: number;
    pitch?: number;
    bearing?: number;
  };
  readonly placement?: {
    longitude: number;
    latitude: number;
    altitude: number;
    rotation: [number, number, number];
    scale: number;
  };
}

/** Curated, CORS-verified public 3D Tiles, 3D Mesh (I3S), 3DGS, and Drive-backed China basemap presets. */
export const QUICK_SCENE_PRESETS: readonly Quick3DScenePreset[] = [
  {
    id: "china-admin-dark",
    label: "中国行政区划 · 科技暗夜底图",
    description: "基于 Drive 数据融合 34 省界与市/县统计 · 霓虹青边界与分区渐变",
    kind: "china-basemap",
    badge: "Drive 底图",
    view: { center: [104.5, 35.8], zoom: 3.8, pitch: 18, bearing: 0 },
  },
  {
    id: "china-admin-3d",
    label: "中国行政区划 · 3D 立体柱状",
    description: "按 Drive 真实下辖区县密度拉伸 3D 高度 · 适合数字孪生大屏汇报",
    kind: "china-3d",
    badge: "Drive 3D",
    view: { center: [107.0, 34.5], zoom: 4.0, pitch: 48, bearing: -12 },
  },
  {
    id: "3d-bag-nl",
    label: "3D BAG 荷兰实景建筑 (LoD 2.2)",
    description: "全国级 3D Tiles 建筑网格模型，免 Key 直连（CORS 已验证）",
    kind: "3d-tiles",
    badge: "3D Tiles",
    url: "https://data.3dbag.nl/v20250903/cesium3dtiles/lod22/tileset.json",
    altitudeOffset: -43,
    qualityFactor: 1.5,
    view: { center: [4.357, 52.011], zoom: 16, pitch: 58, bearing: 25 },
  },
  {
    id: "delaware-3dtiles-11",
    label: "Delaware 3D Tiles 1.1 (glTF Mesh)",
    description: "OGC 3D Tiles 1.1 标准 glTF 建筑网格示例",
    kind: "3d-tiles",
    badge: "3D Tiles 1.1",
    url: "https://bertt.github.io/cesium_3dtiles_samples/samples/1.1/delaware/tileset.json",
    qualityFactor: 1.5,
    view: { center: [-75.55, 39.74], zoom: 15.5, pitch: 55, bearing: 0 },
  },
  {
    id: "sample-b3dm-mesh",
    label: "Batched 3D Mesh 示例 (b3dm)",
    description: "经典 b3dm 批量三维建筑网格切片示例",
    kind: "3d-tiles",
    badge: "3D Mesh",
    url: "https://bertt.github.io/cesium_3dtiles_samples/samples/b3dm/tileset.json",
    qualityFactor: 1.0,
  },
  {
    id: "sf-buildings-i3s",
    label: "旧金山 3D 城市建筑 (ArcGIS I3S)",
    description: "ArcGIS 公开城市级 3D Mesh / SceneServer 图层，免 Token",
    kind: "3d-mesh-i3s",
    badge: "I3S Mesh",
    url: "https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/SanFrancisco_Bldgs/SceneServer/layers/0",
    view: { center: [-122.401, 37.789], zoom: 15.8, pitch: 60, bearing: -25 },
  },
  {
    id: "redlands-bim-i3s",
    label: "Redlands Building E (I3S BIM)",
    description: "ArcGIS 公开 BIM 建筑模型，支持专业分类显隐",
    kind: "3d-mesh-i3s",
    badge: "BIM I3S",
    url: "https://tiles.arcgis.com/tiles/cFEFS0EWrhfDeVw9/arcgis/rest/services/BSL__4326__US_Redlands__BuildingE/SceneServer/layers/0",
    view: { center: [-117.1956, 34.0566], zoom: 18, pitch: 60, bearing: 20 },
  },
  {
    id: "soneva-coral-3dgs",
    label: "马尔代夫珊瑚礁 3DGS (.ply · 27 MB)",
    description: "真实航测 3D 高斯泼溅海底珊瑚礁（含真实 GPS 配准）",
    kind: "gaussian-splat",
    badge: "3DGS PLY",
    url: "https://huggingface.co/datasets/wildflow/soneva-corals/resolve/main/maldives_soneva_hb_20250710/splats/ply/lod3.ply",
    placement: {
      longitude: 73.075207,
      latitude: 5.115959,
      altitude: 4,
      rotation: [0, 0, 180],
      scale: 0.0257,
    },
    view: { center: [73.075207, 5.115959], zoom: 18.5, pitch: 58, bearing: 0 },
  },
  {
    id: "bonsai-mini-3dgs",
    label: "Bonsai 盆景 3DGS (.splat · 8 MB)",
    description: "轻量高速加载的高斯泼溅示例（快速体验首选）",
    kind: "gaussian-splat",
    badge: "3DGS Splat",
    url: "https://huggingface.co/datasets/dylanebert/3dgs/resolve/main/bonsai/bonsai-7k-mini.splat",
    placement: {
      longitude: 139.7671,
      latitude: 35.6812,
      altitude: 10,
      rotation: [180, 0, 0],
      scale: 1.5,
    },
    view: { center: [139.7671, 35.6812], zoom: 19.5, pitch: 55, bearing: 20 },
  },
  {
    id: "kitchen-3dgs",
    label: "Kitchen 室内 3DGS (.splat · 51 MB)",
    description: "高精细度室内重建高斯泼溅场景",
    kind: "gaussian-splat",
    badge: "3DGS Splat",
    url: "https://huggingface.co/datasets/dylanebert/3dgs/resolve/main/kitchen/kitchen-7k.splat",
    placement: {
      longitude: 121.4998,
      latitude: 31.2397,
      altitude: 12,
      rotation: [180, 0, 0],
      scale: 1.5,
    },
    view: { center: [121.4998, 31.2397], zoom: 19.5, pitch: 55, bearing: -15 },
  },
];

const CHINA_REGION_STOPS = [
  { value: "华北", color: "#1E4D6B" },
  { value: "东北", color: "#2B517D" },
  { value: "华东", color: "#0F7A87" },
  { value: "华中", color: "#33548C" },
  { value: "华南", color: "#06B6D4" },
  { value: "西南", color: "#4338CA" },
  { value: "西北", color: "#1E3A5F" },
  { value: "港澳台", color: "#22D3EE" },
];

const CHINA_PROVINCES_LAYER_ID = "china-admin-provinces-drive";
const CHINA_LABELS_LAYER_ID = "china-admin-labels-drive";

let chinaDataPromise: Promise<{
  provinces: FeatureCollection;
  labels: FeatureCollection;
}> | null = null;

async function fetchChinaAdminData(): Promise<{
  provinces: FeatureCollection;
  labels: FeatureCollection;
}> {
  if (!chinaDataPromise) {
    chinaDataPromise = Promise.all([
      fetch("/data/china-provinces.geojson").then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} loading china-provinces.geojson`);
        return r.json() as Promise<FeatureCollection>;
      }),
      fetch("/data/china-province-labels.geojson").then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} loading china-province-labels.geojson`);
        return r.json() as Promise<FeatureCollection>;
      }),
    ])
      .then(([provinces, labels]) => ({ provinces, labels }))
      .catch((err) => {
        chinaDataPromise = null;
        throw err;
      });
  }
  return chinaDataPromise;
}

/**
 * Load the Drive-enriched China Administrative Divisions dataset as a styled
 * obsidian & neon-cyan cartographic base layer (2D flat or 3D extruded).
 */
export async function loadChinaAdminBasemap(extrude3d: boolean): Promise<void> {
  const { provinces, labels } = await fetchChinaAdminData();
  const store = useAppStore.getState();

  // Remove previous copies so switching between 2D/3D updates cleanly in place.
  if (store.layers.some((l) => l.id === CHINA_LABELS_LAYER_ID)) {
    store.removeLayer(CHINA_LABELS_LAYER_ID);
  }
  if (store.layers.some((l) => l.id === CHINA_PROVINCES_LAYER_ID)) {
    store.removeLayer(CHINA_PROVINCES_LAYER_ID);
  }

  const provinceLayer: GeoLibreLayer = {
    id: CHINA_PROVINCES_LAYER_ID,
    name: extrude3d ? "中国行政区划 (3D 立体)" : "中国行政区划 (暗夜科技底图)",
    type: "geojson",
    source: { type: "geojson" },
    visible: true,
    opacity: extrude3d ? 0.92 : 0.88,
    geojson: provinces,
    sourcePath: "/data/china-provinces.geojson",
    style: {
      ...DEFAULT_LAYER_STYLE,
      fillColor: "#0E7490",
      fillOpacity: 0.72,
      strokeColor: "#38BDF8",
      strokeWidth: 1.4,
      strokeOpacity: 0.9,
      vectorStyleMode: "categorized",
      vectorStyleProperty: "region",
      vectorStyleStops: CHINA_REGION_STOPS,
      extrusionEnabled: extrude3d,
      extrusionColor: "#0EA5E9",
      extrusionOpacity: 0.85,
      extrusionHeightProperty: "extrudeHeight",
      extrusionHeightScale: 1,
      extrusionBase: 0,
      labels: {
        ...DEFAULT_LAYER_STYLE.labels,
        enabled: false,
      },
    },
    metadata: {
      identifiable: true,
      description: "数据源自 Google Drive: Administrative-divisions-of-China（含省/市/区县层级统计）",
    },
  };

  const labelLayer: GeoLibreLayer = {
    id: CHINA_LABELS_LAYER_ID,
    name: "中国省级行政区标注",
    type: "geojson",
    source: { type: "geojson" },
    visible: true,
    opacity: 1,
    geojson: labels,
    sourcePath: "/data/china-province-labels.geojson",
    style: {
      ...DEFAULT_LAYER_STYLE,
      circleRadius: 3,
      fillColor: "#38BDF8",
      fillOpacity: 0.85,
      strokeColor: "#040A14",
      strokeWidth: 1.2,
      strokeOpacity: 1,
      labels: {
        ...DEFAULT_LAYER_STYLE.labels,
        enabled: true,
        field: "shortName",
        size: 13,
        color: "#F0F9FF",
        haloColor: "#040A14",
        haloWidth: 2,
        allowOverlap: false,
      },
    },
    metadata: {
      identifiable: true,
      description: "中国省级行政中心与简称标注",
    },
  };

  store.addLayer(provinceLayer);
  store.addLayer(labelLayer);

  // Switch to clean dark Carto Dark Matter basemap for contrast if still on light default.
  store.setBasemapStyleUrl("https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json");
  store.setMapView(
    extrude3d
      ? { center: [107.0, 34.5], zoom: 4.0, pitch: 48, bearing: -12 }
      : { center: [104.5, 35.8], zoom: 3.8, pitch: 18, bearing: 0 },
    true,
  );
}

/** Add a verified 3D Tiles, ArcGIS I3S Mesh, or 3DGS preset directly into the live workspace. */
export async function loadQuickScenePreset(preset: Quick3DScenePreset): Promise<void> {
  if (preset.kind === "china-basemap") {
    await loadChinaAdminBasemap(false);
    return;
  }
  if (preset.kind === "china-3d") {
    await loadChinaAdminBasemap(true);
    return;
  }

  const store = useAppStore.getState();
  if (!preset.url) return;

  if (preset.kind === "3d-tiles" || preset.kind === "3d-mesh-i3s") {
    const id = `quick-${preset.id}`;
    if (store.layers.some((l) => l.id === id)) {
      store.removeLayer(id);
    }
    const isI3s = preset.kind === "3d-mesh-i3s";
    const layer: GeoLibreLayer = {
      id,
      name: preset.label,
      type: "3d-tiles",
      source: {
        type: "3d-tiles",
        url: preset.url,
        ...(preset.altitudeOffset !== undefined ? { altitudeOffset: preset.altitudeOffset } : {}),
        ...(preset.qualityFactor !== undefined ? { qualityFactor: preset.qualityFactor } : {}),
      },
      visible: true,
      opacity: 1,
      style: { ...DEFAULT_LAYER_STYLE },
      metadata: {
        ...(isI3s ? { sourceKind: "arcgis-i3s" } : {}),
        description: preset.description,
      },
      sourcePath: preset.url,
    };
    store.addLayer(layer);
    if (preset.view) {
      store.setMapView(preset.view, true);
    }
    return;
  }

  if (preset.kind === "gaussian-splat") {
    // Raw .ply / .splat files render via maplibre-gl-splat on the MapLibre engine.
    if (store.primaryRenderer !== "maplibre") {
      store.setPrimaryRenderer("maplibre");
    }
    const id = `splat-${preset.id}`;
    if (store.layers.some((l) => l.id === id)) {
      store.removeLayer(id);
    }
    const layer: GeoLibreLayer = {
      id,
      name: preset.label,
      type: "gaussian-splat",
      source: {
        type: "gaussian-splat",
        assetType: "splat",
        sourceId: id,
        url: preset.url,
        ...(preset.placement
          ? {
              longitude: preset.placement.longitude,
              latitude: preset.placement.latitude,
              altitude: preset.placement.altitude,
              rotation: [...preset.placement.rotation],
              scale: preset.placement.scale,
            }
          : {}),
      },
      visible: true,
      opacity: 1,
      style: { ...DEFAULT_LAYER_STYLE },
      metadata: {
        assetType: "splat",
        customLayerType: "gaussian-splat",
        externalNativeLayer: true,
        identifiable: false,
        sourceId: id,
        sourceKind: "splatting-url",
        description: preset.description,
      },
      sourcePath: preset.url,
    };
    store.addLayer(layer);
    if (preset.view) {
      store.setMapView(preset.view, true);
    }
  }
}
