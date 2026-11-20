import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { compileCapylang } from "../src/lib/compile/compileCapylang";
import {
  DEFAULT_EXAMPLE_ID,
  PLAYGROUND_EXAMPLES,
  findExampleById,
} from "../src/lib/examples";
import { runWasm } from "../src/lib/runtime/runWasm";
import { SAMPLE_CAPY } from "../src/lib/sample.capy";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const wasmPath = join(root, "public", "capylang.wasm");

describe("playground examples", () => {
  let compilerBytes: Uint8Array;

  beforeAll(() => {
    expect(existsSync(wasmPath), `missing ${wasmPath}, copy from build/capylang.wasm`).toBe(
      true,
    );
    compilerBytes = new Uint8Array(readFileSync(wasmPath));
  });

  it("keeps the hardcoded default example first", () => {
    expect(PLAYGROUND_EXAMPLES.length).toBeGreaterThan(1);
    expect(PLAYGROUND_EXAMPLES[0].id).toBe(DEFAULT_EXAMPLE_ID);
    expect(PLAYGROUND_EXAMPLES[0].source).toBe(SAMPLE_CAPY);
    expect(findExampleById(DEFAULT_EXAMPLE_ID)).toEqual(PLAYGROUND_EXAMPLES[0]);
    expect(findExampleById("nonexistent")).toBeUndefined();
  });

  it("has unique example IDs and human-readable labels without filenames", () => {
    const ids = PLAYGROUND_EXAMPLES.map((e) => e.id);
    const labels = PLAYGROUND_EXAMPLES.map((e) => e.label);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(labels).size).toBe(labels.length);
    for (const ex of PLAYGROUND_EXAMPLES) {
      expect(ex.id.length).toBeGreaterThan(0);
      expect(ex.label.length).toBeGreaterThan(0);
      expect(ex.label).not.toMatch(/\.capy\b/i);
      expect(ex.source.trim().length).toBeGreaterThan(0);
    }
  });

  it("compiles and executes every dropdown example", async () => {
    for (const ex of PLAYGROUND_EXAMPLES) {
      const compiled = await compileCapylang({
        source: ex.source,
        compilerModule: compilerBytes,
      });
      expect(compiled.ok, `${ex.id} compile stderr: ${compiled.stderr}`).toBe(true);
      expect(compiled.wasm).toBeTruthy();

      const run = await runWasm(compiled.wasm!);
      if (ex.id === "crash") {
        expect(run.ok).toBe(false);
        expect(run.stderr).toMatch(/wasm trap: unreachable/i);
      } else if (ex.id === "example") {
        expect(run.exitCode).toBe(2);
        expect(run.stdout).toContain("1234");
      } else {
        expect(run.ok, `${ex.id} run stderr: ${run.stderr}`).toBe(true);
        expect(run.exitCode).toBe(0);
      }
    }
  });
});
