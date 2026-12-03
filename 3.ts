function hasTree(tree: [number, number], forest: string[]) {
  const row = forest[tree[1]];
  return row && row[tree[0]] === "#";
}
function hasTreeSameRow(x: number, y: number, trees: [number, number][]): number[] {
  const n: number[] = [];
  for (const [x2, y2] of trees) if (y === y2 && x !== x2 && x2 > x) n.push(x2);
  return n;
}
function hasTreeSameColumn(x: number, y: number, trees: [number, number][]): number[] {
  const n: number[] = [];
  for (const [x2, y2] of trees) if (y !== y2 && x === x2 && y2 > y) n.push(y2);
  return n;
}

function isSquare(trees: [number, number][], forest: string[]): number {
  let n = 0;
  for (const [x, y] of trees) {
    const r = hasTreeSameRow(x, y, trees);
    const c = hasTreeSameColumn(x, y, trees);
    if (r.length && c.length)
      for (const tt of c) for (const t of r) if (t - x === tt - y && hasTree(t, tt, forest)) n++;
  }
  return n;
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
