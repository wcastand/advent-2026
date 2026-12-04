import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { one, oneAlt, two, twoAlt } from "./4";

const mylist = readFileSync("4.txt", "utf-8").trim();

const expected: [string, string, number][] = [
  ["rgbrgbrgbr", "rgb", 3],
  ["?rv", "vr", 2],
  ["o??v???y", "ovyvo", 5],
  ["??bg?v??", "bvbg", 4],
  ["??b?????", "b", 1],
  ["???", "r", 1],
];
describe("day 4", () => {
  describe("expected", () => {
    for (const [k, , v] of expected) test(`one ${v}`, () => expect(one(k)).toBe(v));
  });
  // describe("expected 2", () => {
  //   for (const [k, v] of expected2) test(`two ${v}`, () => expect(two(k)).toBe(v));
  // });
});
