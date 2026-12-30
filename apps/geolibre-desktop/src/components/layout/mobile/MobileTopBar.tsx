import { useAppStore } from "@geolibre/core";
import { Button } from "@geolibre/ui";
import { Map as MapIcon, Menu, Moon, Plus, Search, Sun } from "lucide-react";
import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import type { ThemeMode } from "../../../hooks/useThemeMode";
import { applyWorkspaceMode } from "../../../lib/workspace-modes";

const QuickScenesMenu = lazy(() =>
  import("../toolbar/QuickScenesMenu").then((m) => ({ default: m.QuickScenesMenu })),
);

export interface MobileTopBarProps {
  /** Displayed title (project name when set, otherwise resolved app title). */
  title: string;
  /** Whether the user can add data (respects viewer / profile / capability gates). */
  canAddData: boolean;
  /** Whether the Add Data handler is ready for the active renderer. */
  addDataReady: boolean;
  /** Active color theme mode. */
  themeMode: ThemeMode;
  /** Whether the More menu sheet is currently open. */
  menuOpen: boolean;
  /** Open or toggle the mobile More menu sheet. */
  onToggleMenu: () => void;
  /** Open the searchable command palette. */
  onOpenSearch?: () => void;
  /** Open the mobile Add Data quick sheet. */
  onOpenAdd: () => void;
  /** Toggle between light and dark theme modes. */
  onToggleThemeMode: () => void;
  /** Live map engine flyTo callback for immediate animated camera jumps. */
  onFlyTo?: (view: {
    center: [number, number];
    zoom: number;
    pitch?: number;
    bearing?: number;
    duration?: number;
  }) => void;
}

/**
 * Compact single-row mobile header replacing the horizontally scrolling desktop
 * menubar when the phone touch shell is active (GeoLibre#3537).
 *
 * Every action button uses a 44×44px hit target (`h-11 w-11`) and logical
 * spacing utilities so the layout mirrors cleanly in RTL locales.
 */
export function MobileTopBar({
  title,
  canAddData,
  addDataReady,
  themeMode,
  menuOpen,
  onToggleMenu,
  onOpenSearch,
  onOpenAdd,
  onToggleThemeMode,
  onFlyTo,
}: MobileTopBarProps) {
  const { t } = useTranslation();
  const primaryRenderer = useAppStore((s) => s.primaryRenderer);
  const isCesium = primaryRenderer === "cesium";

  const toggleEngine = () => {
    applyWorkspaceMode(isCesium ? "gis-workbench" : "digital-twin", [], { applyLayout: false });
  };

  return (
    <header
      data-testid="mobile-top-bar"
      aria-label={t("mobileShell.topBarLabel")}
      className="flex h-12 min-w-0 shrink-0 items-center gap-0.5 border-b border-border/60 bg-card/80 px-1 backdrop-blur-md"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0"
        aria-label={t("mobileShell.openMenu")}
        aria-pressed={menuOpen}
        onClick={onToggleMenu}
      >
        <Menu className="h-5 w-5" />
      </Button>
      <div className="flex min-w-0 flex-1 items-center gap-1.5 px-0.5">
        <MapIcon className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
        <span className="truncate text-sm font-semibold text-foreground">{title}</span>
      </div>
      <div className="ms-auto flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={toggleEngine}
          aria-label="一键切换 2D MapLibre / 3D Cesium 引擎"
          title={isCesium ? "当前 Cesium 3D 地球，点击切回 MapLibre" : "当前 MapLibre 2D/2.5D，点击切换 Cesium 3D 地球"}
          className={`flex h-7 shrink-0 items-center rounded-full border px-2 text-[11px] font-semibold transition-colors ${
            isCesium
              ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-300"
              : "border-border bg-muted/70 text-foreground"
          }`}
        >
          {isCesium ? "3D 地球" : "2D GIS"}
        </button>
        <Suspense fallback={null}>
          <QuickScenesMenu compact onFlyTo={onFlyTo} />
        </Suspense>
        {onOpenSearch ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-10 w-10 shrink-0"
            aria-label={t("mobileShell.searchCommands")}
            onClick={onOpenSearch}
          >
            <Search className="h-4.5 w-4.5" />
          </Button>
        ) : null}
        {canAddData ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-10 w-10 shrink-0"
            disabled={!addDataReady}
            aria-label={t("mobileShell.addData")}
            onClick={onOpenAdd}
          >
            <Plus className="h-5 w-5" />
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-10 w-10 shrink-0"
          aria-label={
            themeMode === "dark"
              ? t("toolbar.command.switchToLight")
              : t("toolbar.command.switchToDark")
          }
          onClick={onToggleThemeMode}
        >
          {themeMode === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </Button>
      </div>
    </header>
  );
}
