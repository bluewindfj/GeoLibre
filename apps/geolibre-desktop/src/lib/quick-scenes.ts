import { DEFAULT_LAYER_STYLE, useAppStore, type GeoLibreLayer } from "@geolibre/core";
import type { FeatureCollection } from "geojson";

export type QuickSceneKind =
  | "china-basemap"
  | "china-3d"
  | "geojson-url"
  | "3d-tiles"
  | "3d-mesh-i3s"
  | "gaussian-splat"
  | "lidar"
  | "pmtiles"
  | "flatgeobuf"
  | "xyz-raster";

export type QuickSceneCategoryId =
  | "china"
  | "vector"
  | "3d-tiles"
  | "i3s"
  | "3dgs"
  | "lidar"
  | "cloud"
  | "imagery";

export interface Quick3DScenePreset {
  readonly id: string;
  readonly category: QuickSceneCategoryId;
  readonly label: string;
  readonly description: string;
  readonly kind: QuickSceneKind;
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

export const QUICK_SCENE_CATEGORIES: ReadonlyArray<{
  readonly id: QuickSceneCategoryId;
  readonly label: string;
}> = [
  { id: "china", label: "中国底图" },
  { id: "3d-tiles", label: "3D Tiles" },
  { id: "i3s", label: "I3S / Mesh" },
  { id: "3dgs", label: "3DGS 高斯" },
  { id: "lidar", label: "LiDAR 点云" },
  { id: "cloud", label: "云原生" },
  { id: "vector", label: "矢量/实时" },
  { id: "imagery", label: "卫星/夜光" },
];

/**
 * 37 CORS-verified public sample datasets spanning China Drive basemaps,
 * 3D Tiles (incl. Tokyo PLATEAU textured LoD2), ArcGIS I3S Integrated Mesh & BIM,
 * 3D Gaussian Splatting (.ply/.splat), LiDAR (COPC/EPT), cloud-native vectors
 * (PMTiles/FlatGeobuf), live GeoJSON feeds, and global XYZ satellite imagery.
 */
export const QUICK_SCENE_PRESETS: readonly Quick3DScenePreset[] = [
  // ── 中国行政区划底图 (Google Drive) ─────────────────────────────────────────
  {
    id: "china-admin-dark",
    category: "china",
    label: "中国行政区划 · 科技暗夜底图",
    description: "基于 Drive 数据融合 34 省界与市/县统计 · 霓虹青边界与分区渐变",
    kind: "china-basemap",
    badge: "Drive 底图",
    view: { center: [104.5, 35.8], zoom: 3.8, pitch: 18, bearing: 0 },
  },
  {
    id: "china-admin-3d",
    category: "china",
    label: "中国行政区划 · 3D 立体柱状",
    description: "按 Drive 真实下辖区县密度拉伸 3D 高度 · 数字孪生大屏风格",
    kind: "china-3d",
    badge: "Drive 3D",
    view: { center: [107.0, 34.5], zoom: 4.0, pitch: 48, bearing: -12 },
  },

  // ── 3D Tiles / glTF Mesh / PLATEAU ──────────────────────────────────────────
  {
    id: "plateau-tokyo-minato",
    category: "3d-tiles",
    label: "东京港区 PLATEAU 3D 建筑 (带纹理 LoD 2)",
    description: "日本国土交通省官方开放高精度带贴图城市三维建筑",
    kind: "3d-tiles",
    badge: "PLATEAU",
    url: "https://api.plateauview.mlit.go.jp/datacatalog/3dtiles/13103-bldg-lod2-texture-2025/tileset.json",
    qualityFactor: 1.5,
    view: { center: [139.7454, 35.6586], zoom: 16, pitch: 60, bearing: 20 },
  },
  {
    id: "plateau-tokyo-shinjuku",
    category: "3d-tiles",
    label: "东京新宿区 PLATEAU 3D 建筑 (带纹理 LoD 2)",
    description: "新宿高楼群实景贴图 3D Tiles，免 Key 直连",
    kind: "3d-tiles",
    badge: "PLATEAU",
    url: "https://api.plateauview.mlit.go.jp/datacatalog/3dtiles/13104-bldg-lod2-texture-2025/tileset.json",
    qualityFactor: 1.5,
    view: { center: [139.6917, 35.6895], zoom: 16, pitch: 60, bearing: -20 },
  },
  {
    id: "plateau-tokyo-chiyoda",
    category: "3d-tiles",
    label: "东京千代田区 PLATEAU 3D 建筑 (LoD 2 白模)",
    description: "千代田/丸之内/皇居周边轻量级 3D Tiles 白模",
    kind: "3d-tiles",
    badge: "PLATEAU",
    url: "https://api.plateauview.mlit.go.jp/datacatalog/3dtiles/13101-bldg-lod2-notexture-2025/tileset.json",
    qualityFactor: 1.5,
    view: { center: [139.7649, 35.6812], zoom: 15.8, pitch: 58, bearing: 15 },
  },
  {
    id: "3d-bag-nl",
    category: "3d-tiles",
    label: "3D BAG 荷兰全国建筑 (LoD 2.2)",
    description: "覆盖荷兰全国的高精度屋顶建模 3D Tiles（高程已修正 -43m）",
    kind: "3d-tiles",
    badge: "3D Tiles",
    url: "https://archive.3dbag.nl/v20250903/cesium3dtiles/lod22/tileset.json",
    altitudeOffset: -43,
    qualityFactor: 1.5,
    view: { center: [4.357, 52.011], zoom: 16, pitch: 58, bearing: 25 },
  },
  {
    id: "delaware-3dtiles-11",
    category: "3d-tiles",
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
    category: "3d-tiles",
    label: "Batched 3D Mesh 示例 (b3dm)",
    description: "经典 b3dm 批量三维建筑网格切片示例",
    kind: "3d-tiles",
    badge: "b3dm",
    url: "https://bertt.github.io/cesium_3dtiles_samples/samples/b3dm/tileset.json",
    qualityFactor: 1.0,
  },

  // ── ArcGIS I3S 倾斜摄影 / 城市三维 / BIM ────────────────────────────────────
  {
    id: "lyon-integrated-mesh-i3s",
    category: "i3s",
    label: "法国里昂倾斜摄影实景网格 (I3S Mesh)",
    description: "真实航拍连续倾斜摄影 Integrated Mesh 实景三维",
    kind: "3d-mesh-i3s",
    badge: "实景 Mesh",
    url: "https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/Lyon_IntegratedMesh/SceneServer/layers/0",
    view: { center: [4.8357, 45.764], zoom: 16, pitch: 60, bearing: -20 },
  },
  {
    id: "yosemite-integrated-mesh-i3s",
    category: "i3s",
    label: "优胜美地国家公园实景网格 (I3S Mesh)",
    description: "自然峡谷地貌高精度倾斜摄影实景网格",
    kind: "3d-mesh-i3s",
    badge: "自然 Mesh",
    url: "https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/Yosemite_IntegratedMesh/SceneServer/layers/0",
    view: { center: [-119.5936, 37.7456], zoom: 14, pitch: 62, bearing: 30 },
  },
  {
    id: "nyc-lod2-i3s",
    category: "i3s",
    label: "纽约曼哈顿 3D 城市建筑 (LoD 2 I3S)",
    description: "纽约市公开高精度 LoD2 建筑群三维场景服务",
    kind: "3d-mesh-i3s",
    badge: "I3S LoD2",
    url: "https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer/layers/0",
    view: { center: [-73.9855, 40.758], zoom: 15.8, pitch: 60, bearing: -25 },
  },
  {
    id: "sf-buildings-i3s",
    category: "i3s",
    label: "旧金山 3D 城市建筑 (ArcGIS I3S)",
    description: "旧金山市中心三维建筑群场景服务",
    kind: "3d-mesh-i3s",
    badge: "I3S 城市",
    url: "https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/SanFrancisco_Bldgs/SceneServer/layers/0",
    view: { center: [-122.401, 37.789], zoom: 15.8, pitch: 60, bearing: -25 },
  },
  {
    id: "rotterdam-buildings-i3s",
    category: "i3s",
    label: "荷兰鹿特丹 3D 建筑群 (I3S)",
    description: "鹿特丹带贴图三维建筑模型场景",
    kind: "3d-mesh-i3s",
    badge: "I3S 城市",
    url: "https://tiles.arcgis.com/tiles/P3ePLMYs2RVChkJx/arcgis/rest/services/Building_Rotterdam/SceneServer/layers/0",
    view: { center: [4.4777, 51.9244], zoom: 15.8, pitch: 58, bearing: 15 },
  },
  {
    id: "redlands-bim-i3s",
    category: "i3s",
    label: "Redlands Building E (I3S BIM)",
    description: "ArcGIS 公开 BIM 建筑信息模型，支持按专业分类开关",
    kind: "3d-mesh-i3s",
    badge: "BIM I3S",
    url: "https://tiles.arcgis.com/tiles/cFEFS0EWrhfDeVw9/arcgis/rest/services/BSL__4326__US_Redlands__BuildingE/SceneServer/layers/0",
    view: { center: [-117.1956, 34.0566], zoom: 18, pitch: 60, bearing: 20 },
  },

  // ── 3D 高斯泼溅 (3DGS: .ply / .splat) ──────────────────────────────────────
  {
    id: "soneva-coral-3dgs",
    category: "3dgs",
    label: "马尔代夫珊瑚礁 3DGS (.ply · 27 MB)",
    description: "真实航测海底珊瑚礁高斯泼溅（含真实 GPS 地理配准）",
    kind: "gaussian-splat",
    badge: "PLY 实景",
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
    category: "3dgs",
    label: "Bonsai 盆景 3DGS (.splat · 8 MB)",
    description: "轻量高速加载，快速体验 3D 高斯泼溅效果首选",
    kind: "gaussian-splat",
    badge: "Splat 轻量",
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
    id: "bonsai-hq-3dgs",
    category: "3dgs",
    label: "Bonsai 盆景高清 3DGS (.splat)",
    description: "Mip-NeRF 360 经典盆景场景完整 7k 迭代版本",
    kind: "gaussian-splat",
    badge: "Splat 高清",
    url: "https://huggingface.co/datasets/dylanebert/3dgs/resolve/main/bonsai/bonsai-7k.splat",
    placement: {
      longitude: 139.7681,
      latitude: 35.6812,
      altitude: 10,
      rotation: [180, 0, 0],
      scale: 1.5,
    },
    view: { center: [139.7681, 35.6812], zoom: 19.5, pitch: 55, bearing: 20 },
  },
  {
    id: "bicycle-3dgs",
    category: "3dgs",
    label: "Bicycle 自行车 3DGS (.splat)",
    description: "经典户外复杂植被与金属辐射场重建场景",
    kind: "gaussian-splat",
    badge: "3DGS Splat",
    url: "https://huggingface.co/datasets/dylanebert/3dgs/resolve/main/bicycle/bicycle-7k.splat",
    placement: {
      longitude: 116.3972,
      latitude: 39.9075,
      altitude: 10,
      rotation: [180, 0, 0],
      scale: 1.5,
    },
    view: { center: [116.3972, 39.9075], zoom: 19.5, pitch: 55, bearing: 10 },
  },
  {
    id: "garden-3dgs",
    category: "3dgs",
    label: "Garden 花园 3DGS (.splat)",
    description: "户外庭院与桌面细节高斯泼溅经典场景",
    kind: "gaussian-splat",
    badge: "3DGS Splat",
    url: "https://huggingface.co/datasets/dylanebert/3dgs/resolve/main/garden/garden-7k.splat",
    placement: {
      longitude: 114.1694,
      latitude: 22.3193,
      altitude: 10,
      rotation: [180, 0, 0],
      scale: 1.5,
    },
    view: { center: [114.1694, 22.3193], zoom: 19.5, pitch: 55, bearing: 0 },
  },
  {
    id: "kitchen-3dgs",
    category: "3dgs",
    label: "Kitchen 室内厨房 3DGS (.splat · 51 MB)",
    description: "高精细室内光照反射与物体重建场景",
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
  {
    id: "counter-3dgs",
    category: "3dgs",
    label: "Counter 吧台 3DGS (.splat)",
    description: "Mip-NeRF 360 室内厨房吧台高频纹理场景",
    kind: "gaussian-splat",
    badge: "3DGS Splat",
    url: "https://huggingface.co/datasets/dylanebert/3dgs/resolve/main/counter/counter-7k.splat",
    placement: {
      longitude: 121.501,
      latitude: 31.2397,
      altitude: 12,
      rotation: [180, 0, 0],
      scale: 1.5,
    },
    view: { center: [121.501, 31.2397], zoom: 19.5, pitch: 55, bearing: 0 },
  },
  {
    id: "room-3dgs",
    category: "3dgs",
    label: "Room 房间 3DGS (.splat)",
    description: "室内客厅/餐桌完整 360° 高斯泼溅重建",
    kind: "gaussian-splat",
    badge: "3DGS Splat",
    url: "https://huggingface.co/datasets/dylanebert/3dgs/resolve/main/room/room-7k.splat",
    placement: {
      longitude: 113.2644,
      latitude: 23.1291,
      altitude: 12,
      rotation: [180, 0, 0],
      scale: 1.5,
    },
    view: { center: [113.2644, 23.1291], zoom: 19.5, pitch: 55, bearing: 0 },
  },
  {
    id: "stump-3dgs",
    category: "3dgs",
    label: "Stump 森林树桩 3DGS (.splat)",
    description: "森林地表与自然有机形态高斯泼溅示例",
    kind: "gaussian-splat",
    badge: "3DGS Splat",
    url: "https://huggingface.co/datasets/dylanebert/3dgs/resolve/main/stump/stump-7k.splat",
    placement: {
      longitude: 104.0665,
      latitude: 30.5728,
      altitude: 10,
      rotation: [180, 0, 0],
      scale: 1.5,
    },
    view: { center: [104.0665, 30.5728], zoom: 19.5, pitch: 55, bearing: 0 },
  },

  // ── 激光雷达点云 (LiDAR: COPC / EPT) ───────────────────────────────────────
  {
    id: "lidar-autzen-copc",
    category: "lidar",
    label: "Autzen 体育场分类点云 (COPC)",
    description: "云优化 LAZ 八叉树点云（Hobu 官方经典示例）",
    kind: "lidar",
    badge: "COPC",
    url: "https://s3.amazonaws.com/hobu-lidar/autzen-classified.copc.laz",
    view: { center: [-123.0686, 44.0582], zoom: 16, pitch: 55, bearing: 0 },
  },
  {
    id: "lidar-usgs-calhoun-ept",
    category: "lidar",
    label: "USGS 德州海岸激光点云 (EPT)",
    description: "USGS 3DEP 公开 AWS S3 海岸线大规模点云服务",
    kind: "lidar",
    badge: "EPT",
    url: "https://s3.us-west-2.amazonaws.com/usgs-lidar-public/ARRA-TX_CalhounCo_2010/ept.json",
    view: { center: [-96.65, 28.55], zoom: 12, pitch: 45, bearing: 0 },
  },
  {
    id: "lidar-hobbs-ept",
    category: "lidar",
    label: "City of Hobbs 彩色点云 (EPT)",
    description: "240 亿级 RGB 真彩色城市航空激光点云切片",
    kind: "lidar",
    badge: "EPT RGB",
    url: "https://na-c.entwine.io/coh/ept.json",
    view: { center: [-103.136, 32.7026], zoom: 14, pitch: 50, bearing: 0 },
  },

  // ── 云原生矢量与切片 (PMTiles / FlatGeobuf) ─────────────────────────────────
  {
    id: "pmtiles-firenze",
    category: "cloud",
    label: "佛罗伦萨单文件矢量切片 (PMTiles)",
    description: "Protomaps 官方 ODbL 单文件 HTTP Range 矢量切片",
    kind: "pmtiles",
    badge: "PMTiles",
    url: "https://protomaps.github.io/PMTiles/protomaps(vector)ODbL_firenze.pmtiles",
    view: { center: [11.2558, 43.7696], zoom: 12, pitch: 0, bearing: 0 },
  },
  {
    id: "fgb-countries",
    category: "cloud",
    label: "全球国家边界 (FlatGeobuf 流式矢量)",
    description: "二进制 FlatBuffers 空间索引流式矢量格式",
    kind: "flatgeobuf",
    badge: "FGB",
    url: "https://flatgeobuf.org/test/data/countries.fgb",
    view: { center: [15, 25], zoom: 2, pitch: 0, bearing: 0 },
  },
  {
    id: "fgb-us-counties",
    category: "cloud",
    label: "美国全境县界 (FlatGeobuf 流式矢量)",
    description: "按视口空间索引快速拉取 3,000+ 县级多边形",
    kind: "flatgeobuf",
    badge: "FGB",
    url: "https://flatgeobuf.org/test/data/UScounties.fgb",
    view: { center: [-96, 38], zoom: 4, pitch: 0, bearing: 0 },
  },

  // ── 实时矢量 / 全球 GeoJSON ────────────────────────────────────────────────
  {
    id: "usgs-earthquakes-week",
    category: "vector",
    label: "USGS 近 7 天 M2.5+ 实时地震",
    description: "美国地质调查局实时 GeoJSON 地震监测源",
    kind: "geojson-url",
    badge: "实时 GeoJSON",
    url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson",
    view: { center: [130, 20], zoom: 2.2, pitch: 0, bearing: 0 },
  },
  {
    id: "usgs-earthquakes-day",
    category: "vector",
    label: "USGS 近 24 小时全球地震",
    description: "最新全量地震活动实时点位",
    kind: "geojson-url",
    badge: "实时 GeoJSON",
    url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
    view: { center: [-110, 35], zoom: 2.5, pitch: 0, bearing: 0 },
  },
  {
    id: "ne-populated-places",
    category: "vector",
    label: "Natural Earth 全球主要城市",
    description: "含人口、国家、首都等级属性的经典全球点位层",
    kind: "geojson-url",
    badge: "GeoJSON",
    url: "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_populated_places_simple.geojson",
    view: { center: [105, 30], zoom: 2.2, pitch: 0, bearing: 0 },
  },
  {
    id: "ne-countries",
    category: "vector",
    label: "Natural Earth 全球国家边界",
    description: "轻量级全球 1:110M 国家行政多边形",
    kind: "geojson-url",
    badge: "GeoJSON",
    url: "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson",
    view: { center: [20, 20], zoom: 1.8, pitch: 0, bearing: 0 },
  },

  // ── 全球卫星 / 夜光 / 地形影像瓦片 (XYZ / WMTS) ────────────────────────────
  {
    id: "eox-s2cloudless-2023",
    category: "imagery",
    label: "Sentinel-2 全球无云卫星影像 (EOX)",
    description: "欧空局 10m 级别哨兵 2 号年度无云拼接底图",
    kind: "xyz-raster",
    badge: "XYZ 卫星",
    url: "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2023_3857/default/g/{z}/{y}/{x}.jpg",
  },
  {
    id: "nasa-black-marble",
    category: "imagery",
    label: "NASA VIIRS 全球夜间灯光",
    description: "NASA GIBS 黑色大理石夜光遥感图层（适合科技暗夜风）",
    kind: "xyz-raster",
    badge: "NASA 夜光",
    url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png",
  },
  {
    id: "esri-world-imagery",
    category: "imagery",
    label: "Esri 全球高清卫星影像",
    description: "ArcGIS Online 公开全球高分正射影像瓦片",
    kind: "xyz-raster",
    badge: "XYZ 卫星",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  },
  {
    id: "esri-world-topo",
    category: "imagery",
    label: "Esri 全球地形晕渲图",
    description: "清晰山体阴影与地貌纹理全球底图",
    kind: "xyz-raster",
    badge: "XYZ 地形",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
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

export interface QuickSceneLoadOptions {
  onFlyTo?: (view: {
    center: [number, number];
    zoom: number;
    pitch?: number;
    bearing?: number;
    duration?: number;
  }) => void;
}

function flyCameraToView(
  view: { center: [number, number]; zoom: number; pitch?: number; bearing?: number },
  onFlyTo?: QuickSceneLoadOptions["onFlyTo"],
  afterEngineSwitch = false,
): void {
  const store = useAppStore.getState();
  store.setMapView(view, true);
  if (!onFlyTo) return;
  const invoke = () => onFlyTo({ ...view, duration: 1200 });
  if (afterEngineSwitch) {
    // Give the newly mounted engine a moment to initialize before animating.
    window.setTimeout(invoke, 350);
    window.setTimeout(invoke, 950);
  } else {
    invoke();
  }
}

/**
 * Load the Drive-enriched China Administrative Divisions dataset as a styled
 * obsidian & neon-cyan cartographic base layer (2D flat or 3D extruded).
 */
export async function loadChinaAdminBasemap(
  extrude3d: boolean,
  options: QuickSceneLoadOptions = {},
): Promise<void> {
  const { provinces, labels } = await fetchChinaAdminData();
  const store = useAppStore.getState();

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

  store.setBasemapStyleUrl("https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json");
  flyCameraToView(
    extrude3d
      ? { center: [107.0, 34.5], zoom: 4.0, pitch: 48, bearing: -12 }
      : { center: [104.5, 35.8], zoom: 3.8, pitch: 18, bearing: 0 },
    options.onFlyTo,
  );
}

/** Add any verified sample preset directly into the live GeoLibre store. */
export async function loadQuickScenePreset(
  preset: Quick3DScenePreset,
  options: QuickSceneLoadOptions = {},
): Promise<void> {
  if (preset.kind === "china-basemap") {
    await loadChinaAdminBasemap(false, options);
    return;
  }
  if (preset.kind === "china-3d") {
    await loadChinaAdminBasemap(true, options);
    return;
  }

  const store = useAppStore.getState();
  if (!preset.url) return;
  let switchedEngine = false;

  const id = `quick-${preset.id}`;
  if (store.layers.some((l) => l.id === id)) {
    store.removeLayer(id);
  }

  switch (preset.kind) {
    case "3d-tiles":
    case "3d-mesh-i3s": {
      if (store.primaryRenderer !== "cesium") {
        store.setPrimaryRenderer("cesium");
        switchedEngine = true;
      }
      const isI3s = preset.kind === "3d-mesh-i3s";
      store.addLayer({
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
      });
      break;
    }

    case "gaussian-splat": {
      if (store.primaryRenderer !== "maplibre") {
        store.setPrimaryRenderer("maplibre");
        switchedEngine = true;
      }
      const splatId = `splat-${preset.id}`;
      if (store.layers.some((l) => l.id === splatId)) {
        store.removeLayer(splatId);
      }
      store.addLayer({
        id: splatId,
        name: preset.label,
        type: "gaussian-splat",
        source: {
          type: "gaussian-splat",
          assetType: "splat",
          sourceId: splatId,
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
          sourceId: splatId,
          sourceKind: "splatting-url",
          description: preset.description,
        },
        sourcePath: preset.url,
      });
      break;
    }

    case "lidar": {
      store.addLayer({
        id,
        name: preset.label,
        type: "lidar",
        source: {
          type: "lidar",
          url: preset.url,
        },
        visible: true,
        opacity: 1,
        style: { ...DEFAULT_LAYER_STYLE },
        metadata: { description: preset.description },
        sourcePath: preset.url,
      });
      break;
    }

    case "pmtiles": {
      store.addLayer({
        id,
        name: preset.label,
        type: "pmtiles",
        source: {
          type: "pmtiles",
          url: preset.url,
        },
        visible: true,
        opacity: 1,
        style: { ...DEFAULT_LAYER_STYLE },
        metadata: { description: preset.description },
        sourcePath: preset.url,
      });
      break;
    }

    case "flatgeobuf": {
      store.addLayer({
        id,
        name: preset.label,
        type: "flatgeobuf",
        source: {
          type: "flatgeobuf",
          url: preset.url,
        },
        visible: true,
        opacity: 0.9,
        style: {
          ...DEFAULT_LAYER_STYLE,
          fillColor: "#0EA5E9",
          fillOpacity: 0.35,
          strokeColor: "#38BDF8",
          strokeWidth: 1.2,
        },
        metadata: { description: preset.description },
        sourcePath: preset.url,
      });
      break;
    }

    case "geojson-url": {
      const resp = await fetch(preset.url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${preset.url}`);
      const geojson = (await resp.json()) as FeatureCollection;
      const isEarthquake = preset.id.startsWith("usgs-earthquakes");
      store.addLayer({
        id,
        name: preset.label,
        type: "geojson",
        source: { type: "geojson" },
        visible: true,
        opacity: 0.95,
        geojson,
        sourcePath: preset.url,
        style: {
          ...DEFAULT_LAYER_STYLE,
          fillColor: isEarthquake ? "#F97316" : "#22D3EE",
          fillOpacity: isEarthquake ? 0.72 : 0.45,
          strokeColor: isEarthquake ? "#FEF08A" : "#38BDF8",
          strokeWidth: 1.1,
          circleRadius: isEarthquake ? 5 : 4,
        },
        metadata: { identifiable: true, description: preset.description },
      });
      break;
    }

    case "xyz-raster": {
      store.addLayer({
        id,
        name: preset.label,
        type: "xyz",
        source: {
          type: "xyz",
          tiles: [preset.url],
          tileSize: 256,
        },
        visible: true,
        opacity: 1,
        style: { ...DEFAULT_LAYER_STYLE },
        metadata: { description: preset.description },
        sourcePath: preset.url,
      });
      break;
    }
  }

  if (preset.view) {
    flyCameraToView(preset.view, options.onFlyTo, switchedEngine);
  }
}
