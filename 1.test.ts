import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const mylist = readFileSync("1.txt", "utf-8");
const list = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76

`;

function h(input: string) {
  const list = input.split("\n");
  const l = list.map((x) => parseInt(x, 10)).filter(Boolean);
  const hash = new Map<number, number>();
  for (const key of l) hash.set(key, (hash.get(key) ?? 0) + 1);
  return hash;
}
function day1(input: string) {
  const r = new Map([...h(input).entries()].sort(([, a], [, b]) => a - b).slice(-3)).keys();
  return r.toArray();
}
function day2(input: string) {
  const r = new Map([...h(input).entries()].sort(([, a], [, b]) => b - a).slice(-3)).keys();
  return r.toArray();
}

test("example", () => {
  const d = day1(list);
  const d2 = day2(list);
  expect(d).toContainAllValues([76, 57, 43]);
  expect(d.reduce((acc, n) => acc * n, 1)).toBe(186276);

  expect(d2).toContainAllValues([45, 78, 55]);
  expect(d2.reduce((acc, n) => acc * n, 1)).toBe(193050);
});

test("one", () => {
  const d = day1(mylist);
  const d2 = day2(mylist);

  expect(d.reduce((acc, n) => acc * n, 1)).toBe(687028804);
  expect(d2.reduce((acc, n) => acc * n, 1)).toBe(312967830);
});
