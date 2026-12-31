import { describe, expect, test } from "vitest";

import dependabot from "../.github/dependabot.yml?raw";
import pages from "../.github/workflows/pages.yml?raw";
import performance from "../.github/workflows/performance.yml?raw";
import lock from "../package-lock.json?raw";
import manifest from "../package.json?raw";

// The site is built from this repo's dependency tree, so a compromised package
// runs inside the build. These keep that from reaching anything that can publish.

const uses = (text: string) => [...text.matchAll(/^\s*(?:-\s+)?uses:\s*(\S+)/gm)].map((match) => match[1]!);

// The text of a top-level or job-level block, up to the next line indented no deeper.
function block(text: string, header: RegExp): string {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => header.test(line));
  if (start < 0) return "";
  const indent = lines[start]!.match(/^\s*/)![0].length;
  const end = lines.findIndex((line, i) => i > start && line.trim() !== "" && line.match(/^\s*/)![0].length <= indent);
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
}

describe("pages workflow", () => {
  test("pins every action to a full commit SHA", () => {
    const found = uses(pages);
    expect(found.length).toBeGreaterThan(0);
    for (const action of found) expect(action).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/);
  });

  test("grants only read access by default", () => {
    expect(block(pages, /^permissions:/).trim()).toBe("contents: read");
  });

  test("keeps publishing rights out of the job that installs dependencies", () => {
    const build = block(pages, /^ {2}build:/);
    expect(build).toContain("npm ci");
    expect(build).not.toMatch(/\b(pages|id-token|contents):\s*write/);
    expect(build).not.toContain("deploy-pages");
    expect(build).toContain("persist-credentials: false");
  });

  test("gives the deploy job only what publishing needs, and runs no repo code in it", () => {
    const deploy = block(pages, /^ {2}deploy:/);
    expect(block(deploy, /^ {4}permissions:/).trim().split("\n").map((line) => line.trim()).sort()).toEqual([
      "id-token: write",
      "pages: write",
    ]);
    expect(deploy).toContain("needs: build");
    expect(deploy).not.toMatch(/^\s*-?\s*run:/m);
    expect(deploy).not.toContain("checkout");
  });

  test("is kept current by Dependabot", () => {
    expect(dependabot).toContain("package-ecosystem: github-actions");
  });
});

// Runs on every pull request, including ones from forks, and installs dependencies, so it
// must hold nothing that could write to the repo or publish.
describe("performance workflow", () => {
  test("pins every action to a full commit SHA", () => {
    const found = uses(performance);
    expect(found.length).toBeGreaterThan(0);
    for (const action of found) expect(action).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/);
  });

  test("can only read the repo, and nothing in it can write or mint a token", () => {
    expect(block(performance, /^permissions:/).trim()).toBe("contents: read");
    expect(performance).not.toMatch(/\b[\w-]+:\s*write\b/);
    expect(performance).not.toContain("secrets.");
    expect(performance).not.toMatch(/pull_request_target/);
  });

  test("keeps the checkout's credentials out of the steps that run dependencies", () => {
    expect(performance).toContain("persist-credentials: false");
  });
});

// Dependencies the build and CI tools reach, which npm audit holds to account even where
// the vulnerable code can't run. basic-ftp < 6.2.1 backtracks quadratically on a listing line
// (GHSA-c475-qrg2-pj4r), < 6.2.3 crashes on a CR/LF in a password or path (GHSA-r4jh-29pc-gfqr)
// and < 6.2.4 crashes on an MLSD "__proto__" fact (GHSA-5pm8-86m8-9m6r); Lighthouse CI pulls it
// in through proxy-agent and get-uri, which ask for ^5, so it's pinned past all three here.
describe("dependencies", () => {
  const atLeast = (version: string, floor: number[]) => {
    const parts = version.split(".").map(Number);
    for (let i = 0; i < floor.length; i++) {
      if ((parts[i] ?? 0) !== floor[i]) return (parts[i] ?? 0) > floor[i]!;
    }
    return true;
  };

  test("pins basic-ftp past every known advisory", () => {
    expect(JSON.parse(manifest).overrides?.["basic-ftp"]).toBe("^6.2.4");
  });

  test("resolves basic-ftp to a fixed version everywhere in the lockfile", () => {
    const packages: Record<string, { version: string }> = JSON.parse(lock).packages;
    const found = Object.entries(packages).filter(([path]) => path.endsWith("node_modules/basic-ftp"));
    for (const [, entry] of found) expect(atLeast(entry.version, [6, 2, 4])).toBe(true);
  });

  // glob 13.0.5 to 14.0.5 expands braces in `ignore` patterns without the limit it puts on
  // the pattern itself (GHSA-qxr8-q827-836c). Lighthouse's Sentry plugin asks for ^14.0.3,
  // so the lockfile, not an override, is what keeps it on 14.0.6 or later.
  test("resolves no glob in the lockfile to a version with unbounded ignore braces", () => {
    const packages: Record<string, { version: string }> = JSON.parse(lock).packages;
    const found = Object.entries(packages).filter(([path]) => path.endsWith("node_modules/glob"));
    expect(found.length).toBeGreaterThan(0);
    for (const [path, entry] of found) {
      const affected = atLeast(entry.version, [13, 0, 5]) && !atLeast(entry.version, [14, 0, 6]);
      expect(affected, `${path}@${entry.version}`).toBe(false);
    }
  });

  // minimatch 7.4.0 to 11.0.7 compiles long wildcard patterns in quadratic time, mis-escapes,
  // and keeps large brace expansions in a global cache (GHSA-cf2h-pxjq-68xw, GHSA-c859-jr93-m5j4,
  // GHSA-hqmv-qgp3-jx75). Lighthouse's Sentry plugin reaches it through glob 14, so the
  // lockfile keeps it on 11.0.8 or later. The 3.x line used by rimraf is not affected.
  test("resolves no minimatch in the lockfile to an affected 7.4 to 11.0.7 version", () => {
    const packages: Record<string, { version: string }> = JSON.parse(lock).packages;
    const found = Object.entries(packages).filter(([path]) => path.endsWith("node_modules/minimatch"));
    expect(found.length).toBeGreaterThan(0);
    for (const [path, entry] of found) {
      const affected = atLeast(entry.version, [7, 4, 0]) && !atLeast(entry.version, [11, 0, 8]);
      expect(affected, `${path}@${entry.version}`).toBe(false);
    }
  });

  // ws 8.0.0 to 8.22.2 answers pings without a bound on the pongs it queues, so a peer can
  // exhaust memory (GHSA-37g9-w4hg-h9qr). puppeteer-core drives Chrome over it in the
  // performance run; the lockfile keeps it on 8.23.0 or later.
  test("resolves no ws in the lockfile to a version with unbounded pongs", () => {
    const packages: Record<string, { version: string }> = JSON.parse(lock).packages;
    const found = Object.entries(packages).filter(([path]) => path.endsWith("node_modules/ws"));
    expect(found.length).toBeGreaterThan(0);
    for (const [path, entry] of found) {
      const affected = atLeast(entry.version, [8, 0, 0]) && !atLeast(entry.version, [8, 23, 0]);
      expect(affected, `${path}@${entry.version}`).toBe(false);
    }
  });
});
