import { describe, expect, test } from "vitest";

import lock from "../package-lock.json";

// GHSA-wp8c-jm64-5g84: parse5 7.0.0 to 8.1.0 throws a RangeError from its parser on two low
// surrogates in a row (U+DC00 U+DC00), which crashes a Node process that parses such input.
// parse5 is only a dev dependency (jsdom, which the tests run in), and the shipped package has
// none, but the copy installed here has to be a patched one.
function affected(version: string): boolean {
  const [major = 0, minor = 0, patch = 0] = version.split("-")[0]!.split(".").map(Number);
  if (major !== 7 && major !== 8) return false;
  return major === 7 || minor < 1 || (minor === 1 && patch < 1);
}

describe("parse5", () => {
  test("knows which versions are affected", () => {
    for (const version of ["7.0.0", "7.3.0", "8.0.0", "8.0.1", "8.1.0"]) {
      expect(affected(version), version).toBe(true);
    }
    for (const version of ["6.0.1", "8.1.1", "8.2.0", "9.0.0"]) {
      expect(affected(version), version).toBe(false);
    }
  });

  test("resolves to a patched version everywhere in the lockfile", () => {
    const packages = lock.packages as Record<string, { version?: string }>;
    const copies = Object.entries(packages).filter(([path]) => path === "node_modules/parse5" || path.endsWith("/node_modules/parse5"));
    expect(copies.length).toBeGreaterThan(0);
    for (const [path, { version }] of copies) {
      expect(version, path).toBeDefined();
      expect(affected(version!), `${path}@${version}`).toBe(false);
    }
  });

  test("the installed parser takes two low surrogates in a row", () => {
    const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
    expect(() => parse("<p>\uDC00\uDC00</p>")).not.toThrow();
    expect(() => parse("<p>\uDC00\uDC00\uDC00\uDC00 and \uD800\uDC00</p>")).not.toThrow();
    expect(parse("<p>ok</p>").body.textContent).toBe("ok");
  });
});
