import { useAppStore } from "@geolibre/core";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geolibre/ui";
import { AlertCircle, CheckCircle2, Home, Loader2, Search, Sparkles, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Quick3DScenePreset, QuickSceneCategoryId } from "../../../lib/quick-scenes";

type QuickScenesModule = typeof import("../../../lib/quick-scenes");

export interface QuickScenesMenuProps {
  /** Compact icon trigger for mobile top bars. */
  compact?: boolean;
  /** Live map engine flyTo callback for immediate animated camera jumps. */
  onFlyTo?: (view: {
    center: [number, number];
    zoom: number;
    pitch?: number;
    bearing?: number;
    duration?: number;
  }) => void;
}

function getDeviceHint(preset: Quick3DScenePreset): { label: string; className: string } | null {
  if (preset.kind === "gaussian-splat") {
    if (preset.id === "bonsai-mini-3dgs") {
      return {
        label: "手机流畅",
        className: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
      };
    }
    return {
      label: "Wi-Fi 推荐",
      className: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    };
  }
  if (
    preset.kind === "china-basemap" ||
    preset.kind === "geojson-url" ||
    preset.kind === "xyz-raster"
  ) {
    return {
      label: "手机流畅",
      className: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    };
  }
  if (preset.kind === "3d-tiles" || preset.kind === "3d-mesh-i3s") {
    return {
      label: "3D 建筑",
      className: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    };
  }
  return null;
}

/**
 * Compact toolbar menu offering one-click loading of the styled China
 * administrative divisions basemap (from Google Drive) and 35+ verified public
 * 3D Tiles, PLATEAU, ArcGIS I3S Mesh/BIM, 3DGS, LiDAR, cloud-native vector,
 * live GeoJSON, and satellite/night-light imagery samples.
 * Closes immediately on selection and displays a floating toast while jumping
 * to the sample's location.
 */
export function QuickScenesMenu({ compact = false, onFlyTo }: QuickScenesMenuProps) {
  const [open, setOpen] = useState(false);
  const [mod, setMod] = useState<QuickScenesModule | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<QuickSceneCategoryId | "all">("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<{
    kind: "loading" | "success" | "error";
    text: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (
    kind: "loading" | "success" | "error",
    text: string,
    autoHideMs?: number,
  ) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setStatus({ kind, text });
    if (autoHideMs) {
      toastTimerRef.current = window.setTimeout(() => {
        setStatus(null);
        toastTimerRef.current = null;
      }, autoHideMs);
    }
  };

  const ensureModule = async () => {
    if (mod) return mod;
    const loaded = await import("../../../lib/quick-scenes");
    setMod(loaded);
    return loaded;
  };

  const handleSelect = async (preset: Quick3DScenePreset) => {
    // Immediately close the menu so the user sees the map fly to the scene.
    setOpen(false);
    setLoadingId(preset.id);
    const engineNote =
      preset.kind === "gaussian-splat"
        ? " · 自动切至 MapLibre"
        : preset.kind === "3d-tiles" || preset.kind === "3d-mesh-i3s"
          ? " · 自动切至 Cesium 3D"
          : "";
    showToast("loading", `正在加载：${preset.label}${engineNote}`);
    try {
      const loaded = await ensureModule();
      await loaded.loadQuickScenePreset(preset, { onFlyTo });
      showToast("success", `已跳转至：${preset.label}`, 2600);
    } catch (err) {
      console.error("[QuickScenes] failed to load preset", preset.id, err);
      showToast("error", `加载失败：${preset.label}（请检查网络后重试）`, 4200);
    } finally {
      setLoadingId(null);
    }
  };

  const handleResetChina = async () => {
    setOpen(false);
    setLoadingId("china-reset");
    showToast("loading", "正在回到中国暗夜科技底图…");
    try {
      const loaded = await ensureModule();
      await loaded.loadChinaAdminBasemap(false, { onFlyTo });
      showToast("success", "已回到中国视角", 2200);
    } catch (err) {
      console.error("[QuickScenes] failed to reset China basemap", err);
      showToast("error", "加载中国底图失败", 3800);
    } finally {
      setLoadingId(null);
    }
  };

  const handleClearLayers = () => {
    setOpen(false);
    const store = useAppStore.getState();
    const ids = store.layers.map((l) => l.id);
    for (const id of ids) {
      store.removeLayer(id);
    }
    showToast("success", `已清空 ${ids.length} 个图层`, 2200);
  };

  const filteredPresets = useMemo(() => {
    if (!mod) return [];
    const q = query.trim().toLowerCase();
    return mod.QUICK_SCENE_PRESETS.filter((preset) => {
      if (selectedCategory !== "all" && preset.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        preset.label.toLowerCase().includes(q) ||
        preset.description.toLowerCase().includes(q) ||
        preset.badge.toLowerCase().includes(q)
      );
    });
  }, [mod, selectedCategory, query]);

  const grouped = useMemo(() => {
    if (!mod) return [];
    return mod.QUICK_SCENE_CATEGORIES.map((cat) => ({
      ...cat,
      items: filteredPresets.filter((p) => p.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [mod, filteredPresets]);

  const floatingToast =
    status && typeof document !== "undefined"
      ? createPortal(
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex justify-center px-3 sm:bottom-8"
          >
            <div
              className={`flex max-w-[min(92vw,420px)] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium shadow-lg backdrop-blur-md ${
                status.kind === "loading"
                  ? "border-cyan-500/40 bg-card/90 text-cyan-200"
                  : status.kind === "success"
                    ? "border-emerald-500/40 bg-card/90 text-emerald-300"
                    : "border-destructive/50 bg-card/90 text-destructive"
              }`}
            >
              {status.kind === "loading" ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
              ) : status.kind === "success" ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{status.text}</span>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <DropdownMenu
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (nextOpen && !mod) {
            void ensureModule();
          }
        }}
      >
        <DropdownMenuTrigger asChild>
          <Button
            aria-label="示例数据与 3D 场景"
            className={compact ? "h-10 w-10 shrink-0" : "h-7 gap-1 px-2 text-xs"}
            size={compact ? "icon" : "sm"}
            title="加载中国底图与 37+ 公开 GIS / 3D Tiles / Mesh / 3DGS / 点云示例"
            variant="ghost"
          >
            {loadingId ? (
              <Loader2 className={`${compact ? "h-5 w-5" : "h-3.5 w-3.5"} shrink-0 animate-spin`} />
            ) : (
              <Sparkles
                className={`${compact ? "h-5 w-5" : "h-3.5 w-3.5"} shrink-0 text-cyan-500`}
              />
            )}
            {!compact ? (
              <span className="hidden max-w-[140px] truncate md:inline">示例数据 & 3D</span>
            ) : null}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={6}
          className="flex max-h-[74dvh] w-[calc(100vw-1rem)] max-w-[360px] flex-col overflow-hidden p-0"
        >
          <div className="sticky top-0 z-10 border-b bg-popover p-2.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold">全类型示例数据中心</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleResetChina();
                  }}
                  className="flex items-center gap-1 rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium text-cyan-600 transition-colors hover:bg-cyan-500/25 dark:text-cyan-400"
                  title="一键回到中国暗夜科技底图"
                >
                  <Home className="h-3 w-3" />
                  <span>中国</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClearLayers();
                  }}
                  className="flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:text-destructive"
                  title="清空当前全部图层"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>清空</span>
                </button>
              </div>
            </div>

            <div className="relative mb-2">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder="搜索：3DGS、PLATEAU、点云、地震…"
                className="h-9 w-full rounded-md border bg-background ps-8 pe-2 text-xs outline-none focus:ring-1 focus:ring-cyan-500 sm:h-7"
              />
            </div>
            {mod ? (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCategory("all");
                  }}
                  className={`min-h-[28px] rounded px-2 py-1 text-[11px] font-medium transition-colors sm:min-h-0 sm:px-1.5 sm:py-0.5 sm:text-[10px] ${
                    selectedCategory === "all"
                      ? "bg-cyan-500/20 text-cyan-600 dark:text-cyan-400"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  全部 ({mod.QUICK_SCENE_PRESETS.length})
                </button>
                {mod.QUICK_SCENE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCategory(cat.id);
                    }}
                    className={`min-h-[28px] rounded px-2 py-1 text-[11px] font-medium transition-colors sm:min-h-0 sm:px-1.5 sm:py-0.5 sm:text-[10px] ${
                      selectedCategory === cat.id
                        ? "bg-cyan-500/20 text-cyan-600 dark:text-cyan-400"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="overflow-y-auto overscroll-contain p-1">
            {!mod ? (
              <div className="flex items-center gap-2 px-3 py-5 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>正在加载示例数据目录…</span>
              </div>
            ) : grouped.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                没有匹配的示例数据
              </div>
            ) : (
              grouped.map((group, groupIndex) => (
                <div key={group.id}>
                  {groupIndex > 0 ? <DropdownMenuSeparator /> : null}
                  <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground">
                    {group.label} ({group.items.length})
                  </DropdownMenuLabel>
                  {group.items.map((preset) => {
                    const hint = getDeviceHint(preset);
                    return (
                      <DropdownMenuItem
                        key={preset.id}
                        className="flex flex-col items-start gap-0.5 py-2"
                        onSelect={() => {
                          void handleSelect(preset);
                        }}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="truncate text-xs font-medium">{preset.label}</span>
                          <div className="flex shrink-0 items-center gap-1">
                            {hint ? (
                              <span
                                className={`rounded px-1 py-0.5 text-[9px] font-medium leading-none ${hint.className}`}
                              >
                                {hint.label}
                              </span>
                            ) : null}
                            <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium leading-none text-cyan-600 dark:text-cyan-400">
                              {preset.badge}
                            </span>
                          </div>
                        </div>
                        <span className="text-[11px] leading-snug text-muted-foreground">
                          {preset.description}
                        </span>
                      </DropdownMenuItem>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
      {floatingToast}
    </>
  );
}
