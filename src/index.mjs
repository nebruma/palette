// Public API of the palette package. Every port imports from here.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { contrast, deltaE, mix, nearestXterm, luminance } from "./color.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (f) => JSON.parse(readFileSync(join(root, f), "utf8"));

export const theme = readJson("theme.json");
export const palette = readJson("palette.json");
export const version = palette.version;
export { contrast, deltaE, mix, nearestXterm, luminance };

export const COLOR_KEYS = Object.keys(palette.flavors.dark.colors);
export const ROLE_GROUPS = Object.keys(palette.roles);

/** Resolve a role group ({ role: key }) to hex values for one flavour. */
const resolveGroup = (colors, group) =>
  Object.fromEntries(Object.entries(group).map(([role, key]) => [role, key.startsWith("#") ? key : colors[key]]));

/**
 * The 16 ANSI colours, drawing across Nebruma's full cosmic accent range
 * (lavender/nebula blues, plasma/pink magentas, flare/nova golds, comet/sky cyans)
 * rather than washing out the bright row with white.
 */
export const ansi = (flavor) => {
  const c = flavor.colors;
  const dark = flavor.appearance === "dark";
  const normal = [
    dark ? c.surface2 : c.subtext, // 0 black
    c.mars,                        // 1 red
    c.mint,                        // 2 green
    c.flare,                       // 3 yellow (warm amber-peach)
    c.lavender,                    // 4 blue (periwinkle-violet)
    c.plasma,                      // 5 magenta
    c.comet,                       // 6 cyan
    dark ? c.subtext : c.surface2, // 7 white
  ];
  const bright = [
    c.comment,                                                   // 8 bright black (violet-tinted dim text)
    dark ? mix(c.mars, "#ffffff", 0.16) : mix(c.mars, "#000000", 0.12), // 9 bright red
    dark ? mix(c.mint, "#ffffff", 0.16) : mix(c.mint, "#000000", 0.12), // 10 bright green
    c.nova,                                                      // 11 bright yellow (gold)
    c.nebula,                                                    // 12 bright blue (nebula purple)
    c.pink,                                                      // 13 bright magenta (nebula pink)
    c.sky,                                                       // 14 bright cyan (sky blue)
    dark ? c.bright : c.surface1,                                // 15 bright white
  ];
  return [...normal, ...bright];
};

/** Fully resolved flavours: colours, every role group as hex, ANSI 16. */
export const flavors = Object.fromEntries(
  Object.entries(palette.flavors).map(([id, f]) => {
    const roles = { ...palette.roles, ...(f.roles || {}) };
    const resolved = {
      id,
      name: f.name,
      appearance: f.appearance,
      dark: f.appearance === "dark",
      colors: f.colors,
      roleKeys: roles,
    };
    for (const g of Object.keys(roles)) resolved[g] = resolveGroup(f.colors, roles[g]);
    resolved.ansi = ansi(resolved);
    return [id, resolved];
  }),
);

export const flavorList = Object.values(flavors);
export const darkFlavor = flavorList.find((f) => f.dark);
export const lightFlavor = flavorList.find((f) => !f.dark);
