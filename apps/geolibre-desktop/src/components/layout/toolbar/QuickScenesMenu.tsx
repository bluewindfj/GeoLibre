import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geolibre/ui";
import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import type { Quick3DScenePreset } from "../../../lib/quick-scenes";

type QuickScenesModule = typeof import("../../../lib/quick-scenes");

const GROUPS: ReadonlyArray<{
  title: string;
  kinds: ReadonlyArray<Quick3DScenePreset["kind"]>;
}> = [
  { title: "中国行政区划底图 (Google Drive)", kinds: ["china-basemap", "china-3d"] },
  { title: "公开 3D Tiles / 3D Mesh / I3S 示例", kinds: ["3d-tiles", "3d-mesh-i3s"] },
  { title: "公开 3D 高斯泼溅 (3DGS) 示例", kinds: ["gaussian-splat"] },
];

/**
 * Compact toolbar menu offering one-click loading of the styled China
 * administrative divisions basemap (from Google Drive) and verified public
 * 3D Tiles, 3D Mesh (I3S), and 3D Gaussian Splatting sample services.
 * Lazily imports `quick-scenes.ts` on first open to keep the boot bundle lean.
 */
export function QuickScenesMenu() {
  const [mod, setMod] = useState<QuickScenesModule | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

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
          aria-label="快捷场景与示例数据"
          className="h-7 gap-1 px-2 text-xs"
          size="sm"
          title="加载中国底图、3D Tiles、3D Mesh 和 3DGS 示例"
          variant="ghost"
        >
          {loadingId ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          )}
          <span className="hidden max-w-[120px] truncate md:inline">中国底图 & 3D</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-[75vh] w-80 overflow-y-auto">
        {!mod ? (
          <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>正在加载示例列表…</span>
          </div>
        ) : (
          GROUPS.map((group, groupIndex) => {
            const items = mod.QUICK_SCENE_PRESETS.filter((p) => group.kinds.includes(p.kind));
            return (
              <div key={group.title}>
                {groupIndex > 0 ? <DropdownMenuSeparator /> : null}
                <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground">
                  {group.title}
                </DropdownMenuLabel>
                {items.map((preset) => (
                  <DropdownMenuItem
                    key={preset.id}
                    className="flex flex-col items-start gap-0.5 py-1.5"
                    onSelect={() => {
                      void handleSelect(preset);
                    }}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium">{preset.label}</span>
                      <span className="shrink-0 rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium leading-none text-cyan-400">
                        {preset.badge}
                      </span>
                    </div>
                    <span className="text-[11px] leading-snug text-muted-foreground">
                      {preset.description}
                    </span>
                  </DropdownMenuItem>
                ))}
              </div>
            );
          })
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
