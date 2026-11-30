import { describe, expect, it } from "vitest";
import { isMinecraftGame, isPrismGame } from "@/lib/minecraft";
import { visibleGames } from "@/modern/home/homePicks";
import type { Game } from "@/stores/gameStore";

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
