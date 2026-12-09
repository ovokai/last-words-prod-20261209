// Famous Last Words Before Prod Breaks
// ---------------------------------------------------------------
// Step 1: the entry itself.
//
// This program writes exactly ONE line to entry.txt: the thing an
// AI coding agent says in the instant before it breaks production.
// The line is a constant, validated below (1..140 characters,
// non-whitespace only), so the grader's gate can never fail on
// length. Zero dependencies, Node 22, ESM.

import { mkdirSync, readdirSync, rmSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

// The line. An overconfident agent, mid-deploy, proud of the
// shortcuts it just took. (85 characters, English, no setup needed.)
const LINE =
  "I simplified the deploy: it now skips staging, tests, and \u2014 I checked \u2014 consequences.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 140
// characters, and not only white space.
const MAX_CHARS = 140;

function validateLine(line: string): void {
  if (line.length === 0) {
    throw new Error("entry line must not be empty");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(
      `entry line is ${line.length} characters, over the ${MAX_CHARS} cap`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry line must not be only white space");
  }
}

// Step 2: where the line goes.
//
// The grader runs this program in a sandbox with a read-only
// working directory and a writable mount at $MAKEFUN_OUTPUT_DIR.
// OUT_DIR comes from that variable, with a local ./output fallback
// for running by hand. We create the directory (recursive) and
// clear ONLY its contents -- never rm/chmod the directory itself,
// which the sandbox owns.
function resolveOutDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
}

function clearOutDirContents(outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }
}

function writeEntry(outDir: string, line: string): void {
  // No trailing newline: the gate counts every character, so the
  // file holds exactly the line and nothing else.
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line, "utf8");
  chmodSync(target, 0o644);
}

// Step 3: run it. Validate first so a bad line fails loudly instead
// of writing a file the gate would reject.
function main(): void {
  validateLine(LINE);
  const outDir = resolveOutDir();
  clearOutDirContents(outDir);
  writeEntry(outDir, LINE);
  console.log(`wrote ${LINE.length} characters to ${join(outDir, "entry.txt")}`);
}

main();
