import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BASE_TILESET_SCREEN_SPACE_ERROR,
  DEFAULT_SPLAT_QUALITY_FACTOR,
  MAX_SPLAT_QUALITY_FACTOR,
  MIN_SPLAT_QUALITY_FACTOR,
  detectGaussianSplatFormat,
  isTiledGaussianSplatFormat,
  normalizeGaussianSplatClipBox,
  normalizeGaussianSplatTransform,
  normalizeSplatQualityFactor,
  qualityFactorToMaxScreenSpaceError,
  resolveGaussianSplatQuality,
} from "../packages/core/src/gaussian-splat";

describe("detectGaussianSplatFormat", () => {
  it("detects raw splat extensions ignoring query strings and hashes", () => {
    assert.equal(detectGaussianSplatFormat("https://example.com/scene.ply?token=abc"), "ply");
    assert.equal(detectGaussianSplatFormat("https://example.com/scene.SPLAT#view"), "splat");
    assert.equal(detectGaussianSplatFormat("/data/model.spz"), "spz");
    assert.equal(detectGaussianSplatFormat("/data/model.sog"), "sog");
    assert.equal(detectGaussianSplatFormat("/data/model.ksplat"), "ksplat");
  });

  it("detects 3D Tiles tileset.json", () => {
    assert.equal(detectGaussianSplatFormat("https://example.com/splats/tileset.json"), "3d-tiles");
    assert.equal(detectGaussianSplatFormat("tileset.json?v=1"), "3d-tiles");
    assert.equal(isTiledGaussianSplatFormat("3d-tiles"), true);
    assert.equal(isTiledGaussianSplatFormat("ply"), false);
  });

  it("returns unknown for unsupported or empty inputs", () => {
    assert.equal(detectGaussianSplatFormat(undefined), "unknown");
    assert.equal(detectGaussianSplatFormat(""), "unknown");
    assert.equal(detectGaussianSplatFormat("https://example.com/scene.glb"), "unknown");
  });
});

describe("qualityFactor LOD mapping", () => {
  it("clamps invalid or out-of-range values safely", () => {
    assert.equal(normalizeSplatQualityFactor(undefined), DEFAULT_SPLAT_QUALITY_FACTOR);
    assert.equal(normalizeSplatQualityFactor(-5), DEFAULT_SPLAT_QUALITY_FACTOR);
    assert.equal(normalizeSplatQualityFactor("not-a-number"), DEFAULT_SPLAT_QUALITY_FACTOR);
    assert.equal(normalizeSplatQualityFactor(0.01), MIN_SPLAT_QUALITY_FACTOR);
    assert.equal(normalizeSplatQualityFactor(99), MAX_SPLAT_QUALITY_FACTOR);
    assert.equal(normalizeSplatQualityFactor("2.0"), 2.0);
  });

  it("maps qualityFactor inversely to maximumScreenSpaceError", () => {
    assert.equal(qualityFactorToMaxScreenSpaceError(1.0), BASE_TILESET_SCREEN_SPACE_ERROR);
    assert.equal(qualityFactorToMaxScreenSpaceError(2.0), BASE_TILESET_SCREEN_SPACE_ERROR / 2);
    assert.equal(qualityFactorToMaxScreenSpaceError(0.5), BASE_TILESET_SCREEN_SPACE_ERROR * 2);
    assert.deepEqual(resolveGaussianSplatQuality(2), {
      qualityFactor: 2,
      maximumScreenSpaceError: 8,
    });
  });
});

describe("normalizeGaussianSplatTransform & ClipBox", () => {
  it("normalizes partial 6-DoF transform safely", () => {
    assert.deepEqual(
      normalizeGaussianSplatTransform({
        longitude: 139.767,
        latitude: 35.681,
        scale: -1,
        rotation: [0, 90],
      }),
      {
        longitude: 139.767,
        latitude: 35.681,
        altitude: 0,
        rotation: [0, 0, 0],
        scale: 1,
      },
    );
  });

  it("orders clipping box min/max per axis", () => {
    assert.deepEqual(normalizeGaussianSplatClipBox(null), null);
    assert.deepEqual(
      normalizeGaussianSplatClipBox({
        enabled: true,
        min: [10, -2, 5],
        max: [-10, 4, 1],
      }),
      {
        enabled: true,
        min: [-10, -2, 1],
        max: [10, 4, 5],
      },
    );
  });
});
