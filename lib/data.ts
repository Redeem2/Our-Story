import type { ThemeName } from "./types";

export const themeClass: Record<ThemeName, string> = { "Soft Blush": "blush", "Midnight Romance": "midnight", "Vintage Parchment": "parchment" };
export const themeOptions: Array<{ name: ThemeName; description: string }> = [
  { name: "Soft Blush", description: "Warm pink · cream paper" },
  { name: "Midnight Romance", description: "Deep plum · champagne gold" },
  { name: "Vintage Parchment", description: "Linen · sepia terracotta" }
];
