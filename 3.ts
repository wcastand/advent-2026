// Day 3: count the squares whose four corners are all trees ("#")
//   one -> squares with sides parallel to the grid
//   two -> squares at any angle (tilted ones too)
//
// Run `bun 3.ts` to benchmark the original against the alternative.

// ---------------------------------------------------------------------------
// Original
// ---------------------------------------------------------------------------

function hasTree(tree: [number, number], forest: string[]) {
  const row = forest[tree[1]];
  return row && row[tree[0]] === "#";
}

function findTrees(forest: string[]) {
  const lx = (forest[0] ?? []).length;
  const ly = forest.length;
  const trees: [number, number][] = [];
  for (let y = 0; y < ly; y++) {
    for (let x = 0; x < lx; x++) {
      const row = forest[y];
      if (row) {
        const cell = row[x];
        if (cell && cell === "#") trees.push([x, y]);
      }
    }
  }
  return trees;
}

function countSquares(forest: string[], trees: [number, number][], angle = false) {
  const n = new Set();
  for (const [x, y] of trees) {
    for (const [x2, y2] of trees) {
      if (x === x2 && y === y2) continue;
      if (x2 < x || y < y2) continue;
      if (x !== x2 && y !== y2 && !angle) continue;
      const vx = x2 - x;
      const vy = y2 - y;
      const p3: [number, number] = [x2 - vy, y2 + vx];
      const p4: [number, number] = [x - vy, y + vx];
      if (hasTree(p3, forest) && hasTree(p4, forest))
        n.add([[x, y], [x2, y2], p3, p4].sort().join("|"));
    }
  }
  return n.size;
}

export function one(input: string): number {
  const forest = input.split("\n");
  const trees = findTrees(forest);
  return countSquares(forest, trees);
}

export function two(input: string): number {
  const forest = input.split("\n");
  const trees = findTrees(forest);
  return countSquares(forest, trees, true);
}

// ---------------------------------------------------------------------------
// Alternative (built for speed)
//
// Nothing is assumed about the input except "rows of cells, '#' is a tree":
// not its width or height, not that it is square, not that every row has the
// same length (short rows are padded with empty cells), and "\r\n" line
// endings work.
//
// What changes compared to the original:
//   1. The grid is parsed once into a flat Uint8Array (1 = tree) and the trees
//      into Int32Arrays, in reading order (row by row, left to right). A corner
//      check becomes one array read at `y * width + x`: no row lookup, no
//      string indexing, no tuples.
//   2. No Set of joined strings to remove duplicates: every square is found
//      exactly once, by construction. Walk a square p -> q -> r -> s, turning
//      the same way at each corner. Its four sides are v, rot(v), -v, -rot(v),
//      where v = q - p = (a, b) and rot(a, b) = (-b, a). Exactly one of those
//      four has a > 0 and b >= 0, so only that side is used:
//        p = tree, q = p + v (another tree, later in reading order),
//        r = q + rot(v), s = p + rot(v): check those two cells.
//   3. Only the pairs that can form a square are looked at, and the grid
//      bounds are checked once per pair instead of on each cell:
//        - oneAlt: v = (a, 0), so q is in the same row as p. Pairs per row
//          instead of every pair of trees in the grid.
//        - twoAlt: q is in p's row or below, and only the rows where a square
//          can fit are visited: b (q's row - p's row) <= p's x, or s falls off
//          the left edge, and a + b < rows left, or r falls off the bottom.
//          Inside each row, the trees are walked from the first one right of
//          p (a > 0) and the walk stops when a gets too big. That "first one
//          right of p" pointer is kept per row and only moves forward as p
//          moves along its own row, so trees with a <= 0 are skipped for free
//          instead of being visited and thrown away for every p.
//      With those, r and s are always inside the grid: the cell reads need no
//      bounds check.
// ---------------------------------------------------------------------------

const HASH = 35; // "#"
const NEWLINE = 10; // "\n"
const CR = 13; // "\r"

type Forest = {
  grid: Uint8Array; // grid[y * width + x] = 1 if there is a tree
  width: number;
  height: number;
  xs: Int32Array; // trees, in reading order
  ys: Int32Array;
  count: number;
};

export function parseAlt(input: string): Forest {
  // Pass 1: size of the grid and number of trees, so every array is
  // allocated once at its final size.
  let width = 0;
  let height = 0;
  let count = 0;
  let x = 0;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    if (c === NEWLINE) {
      if (x > width) width = x;
      height++;
      x = 0;
    } else if (c !== CR) {
      if (c === HASH) count++;
      x++;
    }
  }
  // The last row, if the input doesn't end with "\n".
  if (x > 0) {
    if (x > width) width = x;
    height++;
  }

  // Pass 2: fill the grid and the tree list.
  const grid = new Uint8Array(width * height);
  const xs = new Int32Array(count);
  const ys = new Int32Array(count);
  let t = 0;
  let y = 0;
  x = 0;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    if (c === NEWLINE) {
      y++;
      x = 0;
    } else if (c !== CR) {
      if (c === HASH) {
        grid[y * width + x] = 1;
        xs[t] = x;
        ys[t] = y;
        t++;
      }
      x++;
    }
  }

  return { grid, width, height, xs, ys, count };
}

export function oneAlt(input: string): number {
  const { grid, width, height, xs, ys, count } = parseAlt(input);
  let n = 0;
  for (let i = 0; i < count; i++) {
    const px = xs[i]!;
    const py = ys[i]!;
    const p = py * width + px;
    const room = height - py; // a < room keeps the bottom side in the grid
    // q = p + (a, 0): the trees after p in the same row.
    for (let j = i + 1; j < count && ys[j] === py; j++) {
      const a = xs[j]! - px;
      if (a >= room) break; // a only grows along the row
      const down = a * width;
      // s = p + (0, a), r = q + (0, a)
      if (grid[p + down] === 1 && grid[p + a + down] === 1) n++;
    }
  }
  return n;
}

export function twoAlt(input: string): number {
  const { grid, width, height, xs, ys, count } = parseAlt(input);

  // rowStart[y] .. rowStart[y + 1] - 1 = indices of the trees in row y.
  const rowStart = new Int32Array(height + 1);
  for (let t = 0; t < count; t++) rowStart[ys[t]! + 1]!++;
  for (let y = 0; y < height; y++) rowStart[y + 1]! += rowStart[y]!;

  // first[y] = first tree of row y right of the current p (a > 0). p moves left
  // to right along its row, so these only ever move forward: reset them once
  // per row of p, not once per p.
  const first = new Int32Array(height);

  let n = 0;
  for (let py = 0; py < height; py++) {
    const end = rowStart[py + 1]!;
    if (rowStart[py] === end) continue; // no tree in this row
    first.set(rowStart.subarray(py, height), py);
    const room = height - py;

    for (let i = rowStart[py]!; i < end; i++) {
      const px = xs[i]!;
      const p = py * width + px;

      // q in p's own row (b = 0): the trees after p.
      for (let j = i + 1; j < end; j++) {
        const a = xs[j]! - px;
        if (a >= room) break;
        const rot = a * width;
        if (grid[p + a + rot] === 1 && grid[p + rot] === 1) n++;
      }

      // q in a row below (b > 0). b > px would put s off the left edge, and
      // a > 0 needs a + b < room, so b < room - 1.
      const lastB = px < room - 2 ? px : room - 2;
      for (let b = 1; b <= lastB; b++) {
        const qy = py + b;
        const rowEnd = rowStart[qy + 1]!;
        let j = first[qy]!;
        while (j < rowEnd && xs[j]! <= px) j++; // skip a <= 0
        first[qy] = j;
        const maxA = room - b; // a < maxA keeps r and s in the grid
        for (; j < rowEnd; j++) {
          const a = xs[j]! - px;
          if (a >= maxA) break; // a only grows along the row
          const rot = a * width - b; // rot(v) = (-b, a) as a flat offset
          const q = p + b * width + a;
          if (grid[q + rot] === 1 && grid[p + rot] === 1) n++;
        }
      }
    }
  }
  return n;
}

// ---------------------------------------------------------------------------
// Benchmark: `bun 3.ts`
// ---------------------------------------------------------------------------

if (import.meta.main) {
  const real = (await Bun.file(`${import.meta.dir}/3.txt`).text()).trim();

  const gen = (w: number, h: number, density: number) => {
    const rows: string[] = [];
    for (let y = 0; y < h; y++) {
      let row = "";
      for (let x = 0; x < w; x++) row += Math.random() < density ? "#" : ".";
      rows.push(row);
    }
    return rows.join("\n");
  };
  const inputs: Record<string, string> = {
    "3.txt": real,
    "50x50, 30% trees": gen(50, 50, 0.3),
    "300x200, 5% trees": gen(300, 200, 0.05),
  };

  // Warm up ~200ms so the JIT optimizes first, then time as many runs again.
  function bench(fn: () => unknown) {
    let iters = 0;
    const warm = Bun.nanoseconds();
    while (Bun.nanoseconds() - warm < 2e8) (fn(), iters++);
    const t = Bun.nanoseconds();
    for (let i = 0; i < iters; i++) fn();
    return ((Bun.nanoseconds() - t) / iters / 1000).toFixed(1).padStart(11) + " µs";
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
