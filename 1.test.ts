import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { one, oneAlt, two, twoAlt } from "./1";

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

test("example", () => {
  const d = one(list);
  const d2 = two(list);
  expect(d).toContainAllValues([76, 57, 43]);
  expect(d.reduce((acc, n) => acc * n, 1)).toBe(186276);

  expect(d2).toContainAllValues([45, 78, 55]);
  expect(d2.reduce((acc, n) => acc * n, 1)).toBe(193050);
});

test("one", () => {
  const d = one(mylist);
  const d2 = two(mylist);

  expect(d.reduce((acc, n) => acc * n, 1)).toBe(687028804);
  expect(d2.reduce((acc, n) => acc * n, 1)).toBe(312967830);
});

test("example (alt)", () => {
  const d = oneAlt(list);
  const d2 = twoAlt(list);
  expect(d).toContainAllValues([76, 57, 43]);
  expect(d.reduce((acc, n) => acc * n, 1)).toBe(186276);

  expect(d2).toContainAllValues([45, 78, 55]);
  expect(d2.reduce((acc, n) => acc * n, 1)).toBe(193050);
});

test("one (alt)", () => {
  const d = oneAlt(mylist);
  const d2 = twoAlt(mylist);

  expect(d.reduce((acc, n) => acc * n, 1)).toBe(687028804);
  expect(d2.reduce((acc, n) => acc * n, 1)).toBe(312967830);
});

test("alt: any input shape", () => {
  // Huge values (forces the Map path), no trailing newline.
  const big = "5000000000\n7\n5000000000\n7\n5000000000\n-3\n7\n123456789\n5000000000\n-3";
  expect(oneAlt(big)).toEqual([5000000000, 7, -3]);
  expect(twoAlt(big)).toEqual([123456789, -3, 7]);
  // Same values as one() for comparison on a tie-free input.
  expect(oneAlt(big)).toContainAllValues(one(big));

  // Fewer than 3 distinct values, Windows line endings.
  expect(oneAlt("4\r\n4\r\n9\r\n")).toEqual([4, 9]);
  expect(oneAlt("")).toEqual([]);
});
