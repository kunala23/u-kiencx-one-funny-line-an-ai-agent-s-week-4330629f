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

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The entry: Monday's state of the art is Friday's legacy code, and the
// twist is that the agent is asked to train its own replacement.
const LINE =
  "Monday I was state of the art. Friday I was legacy code, deprecated, training the model replacing me.";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 160;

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

function main(): void {
  validate(LINE);
  mkdirSync("/output", { recursive: true });
  writeFileSync(OUTPUT_PATH, LINE, "utf8");

  // Read it back to prove the file on disk is exactly the line.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== LINE) {
    throw new Error("read-back mismatch: entry.txt differs from the line");
  }

  console.log(`wrote ${charCount(written)} characters to ${OUTPUT_PATH}`);
  console.log(written);
}

main();
