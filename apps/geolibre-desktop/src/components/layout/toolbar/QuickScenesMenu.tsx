import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geolibre/ui";
import { Loader2, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type {
  Quick3DScenePreset,
  QuickSceneCategoryId,
} from "../../../lib/quick-scenes";

type QuickScenesModule = typeof import("../../../lib/quick-scenes");

export interface QuickScenesMenuProps {
  /** Compact 44x44px icon trigger for mobile top bars. */
  compact?: boolean;
}

/**
 * Compact toolbar menu offering one-click loading of the styled China
 * administrative divisions basemap (from Google Drive) and 35+ verified public
 * 3D Tiles, PLATEAU, ArcGIS I3S Mesh/BIM, 3DGS, LiDAR, cloud-native vector,
 * live GeoJSON, and satellite/night-light imagery samples.
 * Lazily imports `quick-scenes.ts` on first open to keep the boot bundle lean.
 */
export function QuickScenesMenu({ compact = false }: QuickScenesMenuProps) {
  const [mod, setMod] = useState<QuickScenesModule | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<QuickSceneCategoryId | "all">("all");
  const [query, setQuery] = useState("");

  const ensureModule = async () => {
    if (mod) return mod;
    const loaded = await import("../../../lib/quick-scenes");
    setMod(loaded);
    return loaded;
  };

  const handleSelect = async (preset: Quick3DScenePreset) => {
    setLoadingId(preset.id);
    try {
      const loaded = await ensureModule();
      await loaded.loadQuickScenePreset(preset);
    } catch (err) {
      console.error("[QuickScenes] failed to load preset", preset.id, err);
    } finally {
      setLoadingId(null);
    }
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

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open && !mod) {
          void ensureModule();
        }
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button
          aria-label="示例数据与 3D 场景"
          className={
            compact
              ? "h-11 w-11 shrink-0"
              : "h-7 gap-1 px-2 text-xs"
          }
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
        className="flex max-h-[72dvh] w-[calc(100vw-1rem)] max-w-[360px] flex-col overflow-hidden p-0"
      >
        <div className="sticky top-0 z-10 border-b bg-popover p-2.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold">全类型示例数据中心</span>
            {mod ? (
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                {filteredPresets.length} / {mod.QUICK_SCENE_PRESETS.length} 项
              </span>
            ) : null}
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
                全部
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
                {group.items.map((preset) => (
                  <DropdownMenuItem
                    key={preset.id}
                    className="flex flex-col items-start gap-0.5 py-2"
                    onSelect={() => {
                      void handleSelect(preset);
                    }}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium">{preset.label}</span>
                      <span className="shrink-0 rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium leading-none text-cyan-600 dark:text-cyan-400">
                        {preset.badge}
                      </span>
                    </div>
                    <span className="text-[11px] leading-snug text-muted-foreground">
                      {preset.description}
                    </span>
                  </DropdownMenuItem>
                ))}
              </div>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
