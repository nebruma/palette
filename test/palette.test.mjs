// Quality gates from the PRD (section 6). Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { palette, flavorList, COLOR_KEYS, contrast, deltaE } from "../src/index.mjs";

const HEX = /^#[0-9a-f]{6}$/;

// Roles that are dim on purpose and exempt from the AA text rules.
const DIM = new Set(["punct"]);

// Role pairs that often sit next to each other and must look different.
// [roleA, roleB, minimum CIEDE2000]
const DISTINCT = [
  ["keyword", "function", 8],
  ["keyword", "string", 10],
  ["function", "property", 8],
  ["function", "type", 10],
  ["string", "control", 8],
  ["string", "property", 8],
  ["string", "type", 10],
  ["type", "number", 8],
  ["param", "exception", 8],
  ["number", "builtin", 8],
  ["control", "function", 10],
];

test("every flavour defines exactly the same colour keys, as lowercase hex", () => {
  for (const f of flavorList) {
    assert.deepEqual(Object.keys(f.colors).sort(), [...COLOR_KEYS].sort(), `${f.id} keys`);
    for (const [k, v] of Object.entries(f.colors)) assert.match(v, HEX, `${f.id}.${k}`);
  }
});

test("every role points at an existing colour key", () => {
  for (const [group, roles] of Object.entries(palette.roles))
    for (const [role, key] of Object.entries(roles))
      assert.ok(key.startsWith("#") || COLOR_KEYS.includes(key), `${group}.${role} -> ${key}`);
});

for (const f of flavorList) {
  const c = f.colors;
  const ratio = (hex, bg) => contrast(hex, bg).toFixed(2);

  test(`${f.id}: code text roles are ≥ 4.5:1 on base and on the cursor line`, () => {
    for (const [role, hex] of Object.entries(f.syntax)) {
      if (DIM.has(role)) continue;
      assert.ok(contrast(hex, c.base) >= 4.5, `${role} ${hex} on base = ${ratio(hex, c.base)}`);
      assert.ok(contrast(hex, c.surface0) >= 4.5, `${role} ${hex} on surface0 = ${ratio(hex, c.surface0)}`);
    }
  });

  test(`${f.id}: code text roles are ≥ 3:1 on the selection`, () => {
    for (const [role, hex] of Object.entries(f.syntax)) {
      if (DIM.has(role)) continue;
      assert.ok(contrast(hex, c.sel) >= 3, `${role} ${hex} on sel = ${ratio(hex, c.sel)}`);
    }
  });

  test(`${f.id}: main text is ≥ 12:1 on base`, () => {
    assert.ok(contrast(c.text, c.base) >= 12, `text = ${ratio(c.text, c.base)}`);
  });

  test(`${f.id}: dim elements (punctuation, line numbers) stay ≥ 2:1`, () => {
    for (const k of ["overlay0", "overlay1"]) assert.ok(contrast(c[k], c.base) >= 2, `${k} = ${ratio(c[k], c.base)}`);
  });

  test(`${f.id}: diagnostics and git states are ≥ 4.5:1 on base`, () => {
    for (const [role, hex] of Object.entries(f.state)) {
      if (role === "ignored") continue;
      assert.ok(contrast(hex, c.base) >= 4.5, `${role} ${hex} = ${ratio(hex, c.base)}`);
    }
  });

  test(`${f.id}: neighbouring roles are visibly different (CIEDE2000)`, () => {
    for (const [a, b, min] of DISTINCT) {
      const d = deltaE(f.syntax[a], f.syntax[b]);
      assert.ok(d >= min, `${a} ${f.syntax[a]} vs ${b} ${f.syntax[b]}: ΔE ${d.toFixed(1)} < ${min}`);
    }
  });

  test(`${f.id}: background layers step in the right direction`, () => {
    const order = ["crust", "mantle", "base"].map((k) => contrast(c[k], c.text));
    const ok = f.dark ? order[0] >= order[1] && order[1] >= order[2] : order[0] <= order[1] && order[1] <= order[2];
    assert.ok(ok, `crust → mantle → base should move ${f.dark ? "lighter" : "darker"} towards text`);
  });
}
