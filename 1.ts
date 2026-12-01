// Day 1: count how often each number appears.
//   one -> the 3 most frequent numbers
//   two -> the 3 least frequent numbers
//
// Run `bun 1.ts` to benchmark the original against the alternative.

// ---------------------------------------------------------------------------
// Original
// ---------------------------------------------------------------------------

export function h(input: string) {
  const list = input.split("\n");
  const l = list.map((x) => parseInt(x, 10)).filter(Boolean);
  const hash = new Map<number, number>();
  for (const key of l) hash.set(key, (hash.get(key) ?? 0) + 1);
  return hash;
}
export function one(input: string) {
  const r = new Map([...h(input).entries()].sort(([, a], [, b]) => a - b).slice(-3)).keys();
  return r.toArray();
}
export function two(input: string) {
  const r = new Map([...h(input).entries()].sort(([, a], [, b]) => b - a).slice(-3)).keys();
  return r.toArray();
}

// ---------------------------------------------------------------------------
// Alternative (built for speed)
//
// Nothing is assumed about the input except "one integer per line": not how
// many lines there are, not how big or small the numbers are (negatives are
// fine).
//
// What changes compared to the original:
//   1. hAlt parses by hand: no split / map / filter, so no temporary arrays of
//      strings. Numbers go into one typed array, sized once.
//   2. hAlt then counts with the fastest structure for *this* input:
//        - values close together (e.g. 1000 lines between 100 and 999):
//          a counting array, counts[value - min]++. No hashing at all.
//        - values spread out (e.g. 10 values between 0 and 2 billion):
//          a counting array would be huge and mostly empty, so use a Map.
//   3. oneAlt / twoAlt: no sort. One pass that keeps only the 3 best
//      candidates (top-k selection), O(distinct values) instead of
//      O(distinct · log distinct).
// ---------------------------------------------------------------------------

// Character codes, so the hot loop compares numbers rather than strings.
const ZERO = 48; // "0"
const NINE = 57; // "9"
const MINUS = 45; // "-"

// Result of hAlt: the distinct values and how many times each appears.
// values[i] appears counts[i] times. Two flat typed arrays are cheaper to loop
// over than a Map.
type Histogram = { values: Float64Array; counts: Uint32Array; size: number };

export function hAlt(input: string): Histogram {
  // --- Step 1: parse every number into a Float64Array ---------------------
  // We don't know how many numbers there are, but there can't be more than
  // length / 2 + 1: each one needs at least one digit plus one separator.
  // Allocating that upper bound once means the array never has to grow.
  // A Float64Array holds any JS number (same range as parseInt).
  const nums = new Float64Array((input.length >> 1) + 1);
  let len = 0;
  // Track min/max while parsing: their gap decides which counting strategy wins.
  let min = Infinity;
  let max = -Infinity;

  let n = 0; // number currently being parsed (without its sign)
  let neg = false; // saw a "-" just before the digits?
  let inNumber = false; // have we seen a digit since the last separator?

  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    if (c >= ZERO && c <= NINE) {
      // Digit: shift the current number one decimal place left and add the
      // new digit. "4","0","4" -> 4 -> 40 -> 404
      n = n * 10 + (c - ZERO);
      inNumber = true;
    } else if (c === MINUS) {
      neg = true;
    } else if (inNumber) {
      // Any other character ("\n", "\r", " ", ...) ends the number.
      // Blank lines never set inNumber, so they are skipped (what
      // `.filter(Boolean)` did, except a real 0 is still counted here).
      const value = neg ? -n : n;
      nums[len++] = value;
      if (value < min) min = value;
      if (value > max) max = value;
      n = 0;
      neg = false;
      inNumber = false;
    } else {
      neg = false; // a lone "-" with no digits after it
    }
  }
  // The input may not end with a newline: store the last number if there is one.
  // (Done here rather than by looping one step past the end: reading past the
  // string returns NaN and knocks the whole loop off the engine's fast path.)
  if (inNumber) {
    const value = neg ? -n : n;
    nums[len++] = value;
    if (value < min) min = value;
    if (value > max) max = value;
  }

  if (len === 0) return { values: new Float64Array(0), counts: new Uint32Array(0), size: 0 };

  // --- Step 2: count, picking the strategy from the actual data ------------
  const range = max - min + 1;

  // Use a counting array when it stays small compared with the input: at most
  // 4 slots per number, or 65k slots, whichever is larger. Memory stays
  // proportional to the input, and the scan over empty slots stays cheap.
  if (range <= Math.max(len * 4, 1 << 16)) {
    // Dense: counts[v - min] = how many times v appears. Shifting by min makes
    // negatives work and keeps the array no bigger than the actual range.
    const slots = new Uint32Array(range);
    for (let i = 0; i < len; i++) slots[nums[i]! - min]!++;

    // Compact: keep only the slots that were used, so oneAlt / twoAlt never
    // see empty slots.
    const values = new Float64Array(Math.min(range, len));
    const counts = new Uint32Array(values.length);
    let size = 0;
    for (let k = 0; k < range; k++) {
      const c = slots[k]!;
      if (c === 0) continue;
      values[size] = k + min;
      counts[size] = c;
      size++;
    }
    return { values, counts, size };
  }

  // Sparse: a Map only stores values that actually appear.
  const map = new Map<number, number>();
  for (let i = 0; i < len; i++) {
    const v = nums[i]!;
    map.set(v, (map.get(v) ?? 0) + 1);
  }
  const values = new Float64Array(map.size);
  const counts = new Uint32Array(map.size);
  let size = 0;
  for (const [v, c] of map) {
    values[size] = v;
    counts[size] = c;
    size++;
  }
  return { values, counts, size };
}

// Shared top-3 selection.
// sign = +1 -> highest counts win (oneAlt); sign = -1 -> lowest counts win (twoAlt).
// Multiplying by sign turns "lowest" into "highest", so one loop serves both.
function top3({ values, counts, size }: Histogram, sign: 1 | -1): number[] {
  // The 3 best (value, score) pairs so far, best first:
  // index 0 = best, index 2 = the one to beat. -Infinity is beaten by anything.
  const bestVals = [0, 0, 0];
  const bestScores = [-Infinity, -Infinity, -Infinity];

  for (let i = 0; i < size; i++) {
    const score = counts[i]! * sign;
    // Most values fail this check, so the loop does almost nothing for them.
    if (score <= bestScores[2]!) continue;

    // score beats at least the last slot: find where it goes, shifting worse
    // entries down (an insertion sort on a 3-element array).
    let j = 2;
    while (j > 0 && score > bestScores[j - 1]!) {
      bestScores[j] = bestScores[j - 1]!;
      bestVals[j] = bestVals[j - 1]!;
      j--;
    }
    bestScores[j] = score;
    bestVals[j] = values[i]!;
  }

  // Fewer than 3 distinct values: return only the slots that were filled.
  return bestVals.slice(0, Math.min(3, size));
}

// The 3 values that appear most often.
export function oneAlt(input: string): number[] {
  return top3(hAlt(input), 1);
}

// The 3 values that appear least often.
export function twoAlt(input: string): number[] {
  return top3(hAlt(input), -1);
}

// ---------------------------------------------------------------------------
// Benchmark: `bun 1.ts`
// ---------------------------------------------------------------------------

if (import.meta.main) {
  const real = await Bun.file(`${import.meta.dir}/1.txt`).text();

  // Synthetic inputs, to check both counting strategies on bigger data.
  const gen = (lines: number, range: number) =>
    Array.from({ length: lines }, () => Math.floor(Math.random() * range)).join("\n") + "\n";
  const inputs: Record<string, string> = {
    "1.txt": real,
    "200k lines, values < 1k (dense)": gen(200_000, 1_000),
    "200k lines, values < 2e9 (sparse)": gen(200_000, 2e9),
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
