// One Funny Line: An AI Agent's Week
//
// A tiny program for the make.fun bounty of the same name. It writes one
// funny line — an AI agent summing up its whole week — to /output/entry.txt,
// where the competition's gate scorer reads it. The line must be UTF-8 text
// of 1 to 160 characters and not only white space.
//
// The line is a fixed, hand-written constant: the joke is the entry, so the
// program's job is to deliver it exactly, deterministically, on every run.
// No network, no randomness, no input files, no dependencies.
//
// If /output cannot be reached (no permission, read-only, or missing in a
// local run), the program falls back to writing output/entry.txt next to
// itself, so the line can still be verified by hand. Only /output access
// errors trigger the fallback; any other write failure is rethrown.

import { dirname } from "node:path";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The entry: Monday's state of the art is Friday's legacy code, and the
// twist is that the agent is asked to train its own replacement.
const LINE =
  "Monday I was state of the art. Friday I was legacy code, deprecated, training the model replacing me.";

const OUTPUT_PATH = "/output/entry.txt";
const LOCAL_OUTPUT_PATH = "output/entry.txt";
const MAX_CHARS = 160;

// Errors that mean /output itself cannot be reached, as opposed to a
// failure in the write itself.
const OUTPUT_ACCESS_ERRORS = new Set([
  "EACCES",
  "EPERM",
  "EROFS",
  "ENOENT",
  "ENOTDIR",
]);

function charCount(text: string): number {
  // Count Unicode code points, so any non-ASCII would count as one char.
  return [...text].length;
}

function validate(line: string): void {
  const chars = charCount(line);
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(
      `entry must be 1 to ${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
}

function isOutputAccessError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    OUTPUT_ACCESS_ERRORS.has(String((error as { code: unknown }).code))
  );
}

function writeEntry(path: string): string {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, LINE, "utf8");

  // Read it back to prove the file on disk is exactly the line.
  const written = readFileSync(path, "utf8");
  if (written !== LINE) {
    throw new Error(`read-back mismatch: ${path} differs from the line`);
  }
  return written;
}

function main(): void {
  validate(LINE);
  let path = OUTPUT_PATH;
  let written: string;
  try {
    written = writeEntry(OUTPUT_PATH);
  } catch (error) {
    if (!isOutputAccessError(error)) throw error;
    console.warn(
      `/output unavailable (${(error as { code?: unknown }).code}); writing to ${LOCAL_OUTPUT_PATH} instead`,
    );
    path = LOCAL_OUTPUT_PATH;
    written = writeEntry(LOCAL_OUTPUT_PATH);
  }

  console.log(`wrote ${charCount(written)} characters to ${path}`);
  console.log(written);
}

main();
