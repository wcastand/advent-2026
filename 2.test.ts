import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { one, two } from "./2";

const mylist = readFileSync("2.txt", "utf-8").trim();

test("example 1", () => {
  const expected: [string, number][] = [
    ["obbvb", 16],
    ["roygbv", 11],
    ["vbgyor", 30],
    ["vvvvvv", 35],
  ];
  for (const [k, v] of expected) expect(one(k)).toBe(v);
});

test("one", () => {
  expect(one(mylist)).toBe(3582);
});

test("example 2", () => {
  const expected: [string, number][] = [
    ["rybryb", 32],
    ["vrvbvg", 33],
    ["groovyyoyo", 55],
    ["roygbvroygbvroygbv", 103],
  ];
  for (const [k, v] of expected) expect(two(k)).toBe(v);
});

test("two", () => {
  expect(two(mylist)).toBe(5695);
});
