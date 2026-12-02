// Day 2: walk around the colour wheel r -> o -> y -> g -> b -> v -> r ...
//   one -> total steps to visit the colours in the order given
//   two -> same, after sorting the colours (r first, then v b g y o)
//
// Run `bun 2.ts` to benchmark the original against the alternative.

// ---------------------------------------------------------------------------
// Original
// ---------------------------------------------------------------------------

const pattern = "roygbv";
const l = pattern.length;

export function one(input: string): number {
  let i = 0;
  let j = 0;
  let n = 0;
  while (i < input.length) {
    const c = input.charAt(i);
    const x = pattern.indexOf(c);
    if (x < j) n += l - j + x;
    else if (x === j) n += l;
    else n += x - j;

    j = x;
    i++;
  }
  return n;
}

export function two(input: string): number {
  const i = input
    .split("")
    .toSorted((a, b) => (a === "r" ? -1 : b === "r" ? 1 : pattern.indexOf(b) - pattern.indexOf(a)));
  return one(i.join(""));
}

// ---------------------------------------------------------------------------
// Alternative (built for speed)
//
// Nothing is assumed about the input except "a string of the characters
// r o y g b v": not its length, not which colours appear, not how often.
// Any other character (a trailing "\n", "\r", ...) is ignored instead of
// corrupting the result.
//
// What changes compared to the original:
//   1. A 128-entry lookup table replaces pattern.indexOf(charAt(i)): one array
//      read per character, no string allocation, no search.
//   2. The three-way if/else collapses to one step: d = x - j, and if d <= 0
//      we wrapped around (or stayed put), so add a full turn of 6.
//   3. twoAlt never sorts. The sorted string is just "all the r, then all the
//      v, then all the b, ...", so we only need how many of each colour there
//      are (one O(n) pass instead of split + O(n log n) sort + join), then the
//      walk over that sorted string has a closed form:
//        - first char of a run of colour x: d(j, x) steps, as in one()
//        - each of the other k - 1 chars: same colour again = a full turn, 6
// ---------------------------------------------------------------------------

const TURN = 6;

// charCode -> position on the wheel (0..5), or -1 for anything else.
const WHEEL = new Int8Array(128).fill(-1);
for (let k = 0; k < TURN; k++) WHEEL[pattern.charCodeAt(k)] = k;

// Steps to go from position j to position x, always moving forward, at least 1.
// x > j: x - j.  x <= j: wrap around, x - j + 6 (x === j is a full turn).
function step(j: number, x: number): number {
  const d = x - j;
  return d > 0 ? d : d + TURN;
}

export function oneAlt(input: string): number {
  let j = 0;
  let n = 0;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    // c < 128 keeps the table read in bounds (non-ASCII is "anything else").
    const x = c < 128 ? WHEEL[c]! : -1;
    if (x < 0) continue;
    n += step(j, x);
    j = x;
  }
  return n;
}

// The order two() sorts into: r first, then the rest from the far end of the
// wheel backwards. As wheel positions: r=0, v=5, b=4, g=3, y=2, o=1.
const SORTED_ORDER = [0, 5, 4, 3, 2, 1];

export function twoAlt(input: string): number {
  // counts[0..5] = how many of each colour; counts[6] is a junk bucket for
  // other characters, so the loop needs no branch to skip them.
  const counts = new Float64Array(TURN + 1);
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    const x = c < 128 ? WHEEL[c]! : -1;
    counts[x < 0 ? TURN : x]!++;
  }

  let j = 0;
  let n = 0;
  for (const x of SORTED_ORDER) {
    const k = counts[x]!;
    if (k === 0) continue;
    n += step(j, x) + TURN * (k - 1);
    j = x;
  }
  return n;
}

// ---------------------------------------------------------------------------
// Benchmark: `bun 2.ts`
// ---------------------------------------------------------------------------

if (import.meta.main) {
  const real = (await Bun.file(`${import.meta.dir}/2.txt`).text()).trim();

  const gen = (len: number) => {
    let s = "";
    for (let i = 0; i < len; i++) s += pattern[Math.floor(Math.random() * TURN)];
    return s;
  };
  const inputs: Record<string, string> = {
    "2.txt": real,
    "100k chars": gen(100_000),
    "1M chars": gen(1_000_000),
  };

  // Warm up ~200ms so the JIT optimizes first, then time as many runs again.
  function bench(fn: () => unknown) {
    let iters = 0;
    const warm = Bun.nanoseconds();
    while (Bun.nanoseconds() - warm < 2e8) (fn(), iters++);
    const t = Bun.nanoseconds();
    for (let i = 0; i < iters; i++) fn();
    return ((Bun.nanoseconds() - t) / iters / 1000).toFixed(1).padStart(9) + " µs";
  }

  for (const [name, input] of Object.entries(inputs)) {
    if (one(input) !== oneAlt(input) || two(input) !== twoAlt(input)) {
      throw new Error(`mismatch on ${name}`);
    }
    console.log(name);
    console.log(
      "  one   ",
      bench(() => one(input)),
      "  oneAlt",
      bench(() => oneAlt(input)),
    );
    console.log(
      "  two   ",
      bench(() => two(input)),
      "  twoAlt",
      bench(() => twoAlt(input)),
    );
  }
}
