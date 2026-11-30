import * as React from "react";
import { invoke } from "@tauri-apps/api/core";
import { Boxes, LayoutGrid, List, Loader2, RefreshCw, Search } from "lucide-react";
import { useGames } from "@/hooks/useGames";
import { refreshGames } from "@/stores/gameStore";
import { useUiStore, type SortField } from "@/stores/uiStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useToastStore } from "@/stores/toastStore";
import { sortGames, SORT_OPTIONS } from "@/components/Library/GameGrid";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { GameMenuHandlers } from "../library/GameMenuItems";
import { GameGridView } from "../library/GameGridView";
import { EmptyState } from "../library/CompletedTab";

export function isModrinthGame(g: { id: string }): boolean {
  return g.id.startsWith("modrinth_");
}

export function ModrinthPage(menu: GameMenuHandlers) {
  const { games } = useGames();
  const viewMode = useUiStore((s) => s.viewMode);
  const sortField = useUiStore((s) => s.sortField);
  const sortDirection = useUiStore((s) => s.sortDirection);
  const quickViewId = useUiStore((s) => s.quickViewGameId);
  const setQuickViewIds = useUiStore((s) => s.setQuickViewIds);
  const hiddenIds = useSettingsStore((s) => s.hiddenGameIds);
  const addToast = useToastStore((s) => s.addToast);

  const [query, setQuery] = React.useState("");
  const [syncing, setSyncing] = React.useState(false);

  const profiles = React.useMemo(
    () =>
      games.filter(
        (g) => isModrinthGame(g) && !hiddenIds.includes(g.id) && g.status !== "removed",
      ),
    [games, hiddenIds],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? profiles.filter((g) => g.name.toLowerCase().includes(q)) : profiles;
    return sortGames(list, sortField, sortDirection);
  }, [profiles, query, sortField, sortDirection]);

  React.useEffect(() => {
    setQuickViewIds(filtered.map((g) => g.id));
  }, [filtered, setQuickViewIds]);

  const handleSync = React.useCallback(async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await invoke<{ synced: number; iconsCopied: number }>("sync_modrinth_profiles");
      await refreshGames();
      addToast({
        type: "success",
        message: `Modrinth synchronisiert: ${res.synced} Profile (${res.iconsCopied} Icons)`,
      });
    } catch (e) {
      addToast({ type: "error", message: `Modrinth-Sync fehlgeschlagen: ${String(e)}` });
    } finally {
      setSyncing(false);
    }
  }, [syncing, addToast]);

  const openQuickView = React.useCallback(
    (id: string) => useUiStore.getState().setQuickViewGameId(id),
    [],
  );
  const openFull = React.useCallback(
    (id: string) => useUiStore.getState().setDetailOverlayGameId(id),
    [],
  );

  return (
    <div data-testid="modrinth-page" className="relative flex flex-col">
      <div className="flex flex-col gap-0 px-6 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-border pb-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="flex items-center gap-2.5 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
              <Boxes className="size-6 text-[#1bd96a]" strokeWidth={1.8} />
              Modrinth
            </h1>
            <span className="text-[13px] text-muted-foreground">
              {profiles.length} {profiles.length === 1 ? "Profil" : "Profile"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Profile suchen..."
                className="h-9 w-48 rounded-lg border border-input bg-background/60 pl-8 pr-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <button
              type="button"
              onClick={handleSync}
              disabled={syncing}
              className="pressable flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-input bg-background/60 px-3 text-sm font-medium text-foreground outline-none hover:bg-accent/60 disabled:opacity-60"
            >
              {syncing ? (
                <Loader2 className="size-4 animate-spin text-[#1bd96a]" />
              ) : (
                <RefreshCw className="size-4 text-[#1bd96a]" strokeWidth={1.7} />
              )}
              Profile synchronisieren
            </button>

            <Select value={sortField} onValueChange={(v) => useUiStore.getState().setSortField(v as SortField)}>
              <SelectTrigger aria-label="Sort profiles" className="min-w-44">
                <span className="text-muted-foreground">Sort</span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <SegmentedControl
              aria-label="Layout"
              value={viewMode}
              onValueChange={(v) => useUiStore.getState().setViewMode(v)}
              options={[
                { value: "grid", label: "Grid view", icon: <LayoutGrid className="size-3.5" strokeWidth={1.5} />, iconOnly: true },
                { value: "list", label: "List view", icon: <List className="size-3.5" strokeWidth={1.5} />, iconOnly: true },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="px-6 pb-10 pt-5">
        {filtered.length === 0 ? (
          <EmptyState
            title="Keine Modrinth-Profile gefunden"
            body="Klicke auf „Profile synchronisieren“, um deine installierten Modrinth-Instanzen samt Icons zu laden."
            action={
              <button
                type="button"
                onClick={handleSync}
                className="pressable h-9 rounded-lg bg-[#1bd96a] px-4 text-sm font-semibold text-black outline-none hover:brightness-110"
              >
                Modrinth synchronisieren
              </button>
            }
          />
        ) : (
          <GameGridView
            games={filtered}
            viewMode={viewMode}
            selectedId={quickViewId}
            onOpen={openQuickView}
            onOpenFull={openFull}
            {...menu}
          />
        )}
      </div>
    </div>
  );
}
