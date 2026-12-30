import { describe, expect, test } from "vitest";

import lock from "../package-lock.json";
import manifest from "../package.json";

// GHSA-p4f5-76q4-ffq7: a Vite dev server that is reachable over the network can be made to run
// code that a request carries. Vite is only a dev dependency (the shipped package has none), but
// `npm run demo` starts its dev server, so the copy installed here has to be a patched one.
// Affected: 4.0.0 to 6.4.5, 7.0.0 to 7.3.7, 8.0.0 to 8.1.6, 8.2.0 to 8.2.4, 8.3.0 to 8.3.6.
function affected(version: string): boolean {
  const [major = 0, minor = 0, patch = 0] = version.split("-")[0]!.split(".").map(Number);
  if (major >= 9) return false;
  if (major === 8) return minor < 1 || (minor === 1 && patch < 7) || (minor === 2 && patch < 5) || (minor === 3 && patch < 7);
  if (major === 7) return minor < 3 || (minor === 3 && patch < 8);
  if (major >= 4) return major < 6 || minor < 4 || (minor === 4 && patch < 6);
  return false;
}

describe("vite", () => {
  test("knows which versions are affected", () => {
    for (const version of ["4.5.0", "6.4.5", "7.3.7", "8.0.9", "8.1.6", "8.2.4", "8.3.5", "8.3.6"]) {
      expect(affected(version), version).toBe(true);
    }
    for (const version of ["6.4.6", "7.3.8", "8.1.7", "8.2.5", "8.3.7", "8.4.0", "9.0.0"]) {
      expect(affected(version), version).toBe(false);
    }
  });

  test("resolves to a patched version everywhere in the lockfile", () => {
    const packages = lock.packages as Record<string, { version?: string }>;
    const copies = Object.entries(packages).filter(([path]) => path === "node_modules/vite" || path.endsWith("/node_modules/vite"));
    expect(copies.length).toBeGreaterThan(0);
    for (const [path, { version }] of copies) {
      expect(version, path).toBeDefined();
      expect(affected(version!), `${path}@${version}`).toBe(false);
    }
  });

  test("asks for no version older than the patch", () => {
    const range = manifest.devDependencies.vite;
    expect(range).toMatch(/^[\^~]?\d+\.\d+\.\d+$/);
    expect(affected(range.replace(/^[\^~]/, "")), range).toBe(false);
  });

  test("never starts its dev server on a network address", () => {
    for (const [name, command] of Object.entries(manifest.scripts)) {
      if (/\bvite\b/.test(command)) expect(command, name).not.toMatch(/--host|--open\s+http/);
    }
  });
});
