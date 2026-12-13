// Fridge Light at 3 A.M. — one deterministic line, written to /output/entry.txt.
// The light narrates: concrete leftover, mumbled excuse, breakfast blame, final turn.
// Revision: stricter validation — the four beats must appear in story order,
// the line must be a single clean line (no control characters, no edge
// whitespace), and the readback is compared byte-for-byte, not just as text.
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 160;

// The beats, in the order the fridge light tells them: the leftover, the
// excuse whispered over it, the brother blamed at breakfast, the rehearsal.
const BEATS = [
  "last cold gyoza",
  "they'd spoil by morning",
  "blame your brother at breakfast",
  "practised his name between bites",
] as const;

const line =
  "3 a.m.: you ate the last cold gyoza whispering 'they'd spoil by morning,' " +
  "you'll blame your brother at breakfast — you practised his name between bites.";

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`entry must be 1-${MAX_CHARS} chars, got ${text.length}`);
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  // One line only: reject newlines and any other control characters so the
  // output file is exactly the entry, with nothing hidden inside it.
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      throw new Error(`entry contains a control character (U+${code.toString(16)})`);
    }
  }
  // Every beat present, and in narrative order — a shuffled line would keep
  // the same words but lose the story, so order is part of the contract.
  let cursor = -1;
  for (const beat of BEATS) {
    const at = text.indexOf(beat);
    if (at === -1) throw new Error(`missing beat: ${beat}`);
    if (at <= cursor) throw new Error(`beat out of order: ${beat}`);
    cursor = at;
  }
  if (!text.startsWith("3 a.m.:")) {
    throw new Error("entry must open with the 3 a.m. timestamp");
  }
  if (!text.endsWith(".")) throw new Error("entry must end with a full stop");
}

validate(line);

const payload = Buffer.from(line, "utf8");
mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, payload);

// Readback: compare raw bytes and on-disk size, so an encoding surprise
// (BOM, newline translation, truncation) fails loudly instead of shipping.
const back = readFileSync(OUTPUT_PATH);
if (!back.equals(payload)) throw new Error("readback mismatch (bytes differ)");
const { size } = statSync(OUTPUT_PATH);
if (size !== payload.length) {
  throw new Error(`output size ${size} != payload ${payload.length} bytes`);
}

console.log(
  `wrote ${line.length} chars (${payload.length} bytes) to ${OUTPUT_PATH}`,
);
