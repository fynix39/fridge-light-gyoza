// Fridge Light at 3 A.M. — one deterministic line, written to /output/entry.txt.
// The light narrates: concrete leftover, mumbled excuse, breakfast blame, final turn.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const line =
  "3 a.m.: you ate the last cold gyoza whispering 'they'd spoil by morning,' " +
  "you'll blame your brother at breakfast — you practised his name between bites.";

function validate(text: string): void {
  if (text.length < 1 || text.length > 160) {
    throw new Error(`entry must be 1-160 chars, got ${text.length}`);
  }
  if (!text.trim()) throw new Error("entry is only whitespace");
  for (const required of ["gyoza", "spoil by morning", "brother at breakfast"]) {
    if (!text.includes(required)) throw new Error(`missing beat: ${required}`);
  }
}

validate(line);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");
const back = readFileSync("/output/entry.txt", "utf8");
if (back !== line) throw new Error("readback mismatch");
console.log(`wrote ${line.length} chars to /output/entry.txt`);
