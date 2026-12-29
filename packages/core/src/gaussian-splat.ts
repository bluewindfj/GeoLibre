/**
 * Engine-agnostic 3D Gaussian Splatting (3DGS) helpers shared across
 * MapLibre (`maplibre-gl-splat`) and CesiumJS (`KHR_gaussian_splatting`
 * 3D Tiles) rendering paths.
 */

export type GaussianSplatFormat = "ply" | "splat" | "spz" | "sog" | "ksplat" | "3d-tiles" | "unknown";

/** 6-DoF georeferencing transform for placing a Gaussian splat scene on the globe. */
export interface GaussianSplatTransform {
  longitude: number;
  latitude: number;
  altitude: number;
  /** Euler rotation in degrees: `[rx, ry, rz]`. */
  rotation: [number, number, number];
  /** Uniform scale multiplier (> 0). */
  scale: number;
}

/** Optional axis-aligned local clipping box for a Gaussian splat scene. */
export interface GaussianSplatClipBox {
  enabled: boolean;
  min: [number, number, number];
  max: [number, number, number];
}

/**
 * LOD & visual quality settings inspired by LuciadRIA 2026.1's `qualityFactor`.
 * Higher values refine detail at the cost of more tiles and GPU memory.
 */
export interface GaussianSplatQualitySettings {
  /** Detail multiplier in `[MIN_SPLAT_QUALITY_FACTOR, MAX_SPLAT_QUALITY_FACTOR]`. Default `1.0`. */
  qualityFactor: number;
  /** Cesium-compatible screen-space error threshold derived from `qualityFactor`. */
  maximumScreenSpaceError: number;
}

export const DEFAULT_SPLAT_QUALITY_FACTOR = 1.0;
export const MIN_SPLAT_QUALITY_FACTOR = 0.25;
export const MAX_SPLAT_QUALITY_FACTOR = 4.0;
/** Default Cesium `Cesium3DTileset.maximumScreenSpaceError`. */
export const BASE_TILESET_SCREEN_SPACE_ERROR = 16;

const RAW_SPLAT_EXTENSIONS: ReadonlyArray<readonly [string, GaussianSplatFormat]> = [
  [".ksplat", "ksplat"],
  [".splat", "splat"],
  [".ply", "ply"],
  [".spz", "spz"],
  [".sog", "sog"],
];

/**
 * Detect the Gaussian splatting source format from a URL or file path.
 * Query strings and URL fragments are ignored.
 */
export function detectGaussianSplatFormat(urlOrPath: string | undefined): GaussianSplatFormat {
  if (!urlOrPath || typeof urlOrPath !== "string") return "unknown";
  const cleaned = urlOrPath.split(/[?#]/, 1)[0]?.toLowerCase() ?? "";
  if (!cleaned) return "unknown";
  if (cleaned.endsWith("/tileset.json") || cleaned === "tileset.json") {
    return "3d-tiles";
  }
  for (const [ext, format] of RAW_SPLAT_EXTENSIONS) {
    if (cleaned.endsWith(ext)) return format;
  }
  return "unknown";
}

/** True when a source format can stream natively via Cesium 3D Tiles (`KHR_gaussian_splatting`). */
export function isTiledGaussianSplatFormat(format: GaussianSplatFormat): boolean {
  return format === "3d-tiles";
}

/** Clamp an untrusted numeric `qualityFactor` into a safe range, falling back to `1.0`. */
export function normalizeSplatQualityFactor(raw: unknown): number {
  const num = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  if (!Number.isFinite(num) || num <= 0) return DEFAULT_SPLAT_QUALITY_FACTOR;
  return Math.min(MAX_SPLAT_QUALITY_FACTOR, Math.max(MIN_SPLAT_QUALITY_FACTOR, num));
}

/**
 * Convert a `qualityFactor` multiplier (default `1.0`) to a Cesium
 * `maximumScreenSpaceError` value. Larger `qualityFactor` lowers the error
 * threshold so finer tiles load earlier.
 */
export function qualityFactorToMaxScreenSpaceError(
  qualityFactor: number,
  baseError: number = BASE_TILESET_SCREEN_SPACE_ERROR,
): number {
  const factor = normalizeSplatQualityFactor(qualityFactor);
  const base = Number.isFinite(baseError) && baseError > 0 ? baseError : BASE_TILESET_SCREEN_SPACE_ERROR;
  return Number((base / factor).toFixed(2));
}

/** Build a normalized quality settings object from an optional raw layer source value. */
export function resolveGaussianSplatQuality(rawQualityFactor: unknown): GaussianSplatQualitySettings {
  const qualityFactor = normalizeSplatQualityFactor(rawQualityFactor);
  return {
    qualityFactor,
    maximumScreenSpaceError: qualityFactorToMaxScreenSpaceError(qualityFactor),
  };
}

function finiteNumber(value: unknown, fallback: number): number {
  const num = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(num) ? num : fallback;
}

function normalizeVec3(value: unknown, fallback: [number, number, number]): [number, number, number] {
  if (!Array.isArray(value) || value.length < 3) return [...fallback];
  return [
    finiteNumber(value[0], fallback[0]),
    finiteNumber(value[1], fallback[1]),
    finiteNumber(value[2], fallback[2]),
  ];
}

/** Normalize an untrusted layer `source` record into a safe 6-DoF transform. */
export function normalizeGaussianSplatTransform(
  raw: Record<string, unknown> | undefined | null,
): GaussianSplatTransform {
  const source = raw ?? {};
  const rawScale = finiteNumber(source.scale, 1);
  return {
    longitude: finiteNumber(source.longitude, 0),
    latitude: finiteNumber(source.latitude, 0),
    altitude: finiteNumber(source.altitude, 0),
    rotation: normalizeVec3(source.rotation, [0, 0, 0]),
    scale: rawScale > 0 ? rawScale : 1,
  };
}

/** Normalize an optional local clipping box from untrusted layer source metadata. */
export function normalizeGaussianSplatClipBox(
  raw: unknown,
): GaussianSplatClipBox | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const min = normalizeVec3(record.min, [-1, -1, -1]);
  const max = normalizeVec3(record.max, [1, 1, 1]);
  return {
    enabled: Boolean(record.enabled),
    min: [Math.min(min[0], max[0]), Math.min(min[1], max[1]), Math.min(min[2], max[2])],
    max: [Math.max(min[0], max[0]), Math.max(min[1], max[1]), Math.max(min[2], max[2])],
  };
}
