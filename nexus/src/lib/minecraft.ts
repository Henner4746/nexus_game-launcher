/** Minecraft instances (Prism Launcher, Modrinth App) live in their own tab. */
export function isMinecraftGame(g: { id: string }): boolean {
  return g.id.startsWith("prism_") || g.id.startsWith("modrinth_");
}

export function isPrismGame(g: { id: string }): boolean {
  return g.id.startsWith("prism_");
}
