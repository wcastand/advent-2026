import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { one, oneAlt, two, twoAlt } from "./2";

const mylist = readFileSync("2.txt", "utf-8").trim();

const expected: [string, number][] = [
  ["obbvb", 16],
  ["roygbv", 11],
  ["vbgyor", 30],
  ["vvvvvv", 35],
];
const expected2: [string, number][] = [
  ["rybryb", 32],
  ["vrvbvg", 33],
  ["groovyyoyo", 55],
  ["roygbvroygbvroygbv", 103],
];

describe("day 2", () => {
  describe("expected", () => {
    for (const [k, v] of expected) test(`one ${v}`, () => expect(one(k)).toBe(v));
    for (const [k, v] of expected2) test(`two ${v}`, () => expect(two(k)).toBe(v));
    for (const [k, v] of expected) test(`one alt ${v}`, () => expect(oneAlt(k)).toBe(v));
    for (const [k, v] of expected2) test(`two alt ${v}`, () => expect(twoAlt(k)).toBe(v));
  });

  test("one", () => expect(one(mylist)).toBe(3582));
  test("two", () => expect(two(mylist)).toBe(5695));
  test("one (alt)", () => expect(oneAlt(mylist)).toBe(3582));
  test("two (alt)", () => expect(twoAlt(mylist)).toBe(5695));
});
