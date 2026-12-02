import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { one, oneAlt, two, twoAlt } from "./2";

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

test("example 1 (alt)", () => {
  const expected: [string, number][] = [
    ["obbvb", 16],
    ["roygbv", 11],
    ["vbgyor", 30],
    ["vvvvvv", 35],
  ];
  for (const [k, v] of expected) expect(oneAlt(k)).toBe(v);
});

test("one (alt)", () => {
  expect(oneAlt(mylist)).toBe(3582);
});

test("example 2 (alt)", () => {
  const expected: [string, number][] = [
    ["rybryb", 32],
    ["vrvbvg", 33],
    ["groovyyoyo", 55],
    ["roygbvroygbvroygbv", 103],
  ];
  for (const [k, v] of expected) expect(twoAlt(k)).toBe(v);
});

test("two (alt)", () => {
  expect(twoAlt(mylist)).toBe(5695);
});

test("alt: any input shape", () => {
  // Empty, single chars, missing colours.
  for (const s of ["", "r", "o", "v", "bbb", "ovo", "yyyyg"]) {
    expect(oneAlt(s)).toBe(one(s));
    expect(twoAlt(s)).toBe(two(s));
  }
  // Untrimmed input (trailing newline, CRLF) gives the same answer as trimmed.
  expect(oneAlt(mylist + "\r\n")).toBe(3582);
  expect(twoAlt(mylist + "\n")).toBe(5695);
  // Random strings agree with the original.
  for (let t = 0; t < 50; t++) {
    let s = "";
    const len = Math.floor(Math.random() * 200);
    for (let i = 0; i < len; i++) s += "roygbv"[Math.floor(Math.random() * 6)];
    expect(oneAlt(s)).toBe(one(s));
    expect(twoAlt(s)).toBe(two(s));
  }
});
