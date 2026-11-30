import { describe, expect, it } from "vitest";
import { isMinecraftGame, isPrismGame } from "@/lib/minecraft";
import { visibleGames } from "@/modern/home/homePicks";
import type { Game } from "@/stores/gameStore";
import { progressLabel, progressFraction } from "@/modern/minecraft/useMinecraftProgress";

const game = (id: string) => ({ id, status: "playing", isHidden: false }) as unknown as Game;

describe("minecraft ids", () => {
  it("recognises Prism and Modrinth instances", () => {
    expect(isMinecraftGame({ id: "prism_26_3_modpack" })).toBe(true);
    expect(isMinecraftGame({ id: "modrinth_fabulously_optimized" })).toBe(true);
    expect(isMinecraftGame({ id: "steam_570" })).toBe(false);
    expect(isPrismGame({ id: "modrinth_x" })).toBe(false);
  });

  it("keeps instances off the Home shelves", () => {
    const ids = visibleGames([game("prism_a"), game("modrinth_b"), game("steam_1")], []).map((g) => g.id);
    expect(ids).toEqual(["steam_1"]);
  });
});


describe("minecraft progress", () => {
  it("shows counts for files and percent for bytes", () => {
    expect(progressLabel({ task: "t", stage: "Mods werden geladen", done: 3, total: 120 })).toBe("Mods werden geladen · 3/120");
    expect(progressLabel({ task: "t", stage: "Download", done: 5_000_000, total: 10_000_000 })).toBe("Download · 50 %");
    expect(progressLabel(undefined)).toBeNull();
    expect(progressFraction({ task: "t", stage: "x", done: 1, total: 4 })).toBe(0.25);
    expect(progressFraction({ task: "t", stage: "x", done: 0, total: 0 })).toBeNull();
  });
});
