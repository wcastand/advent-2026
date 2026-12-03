import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { one, oneAlt, two, twoAlt } from "./3";

const mylist = readFileSync("3.txt", "utf-8").trim();

const expected: [string, number][] = [
  [
    `#...#
.....
.....
.....
#...#`,
    1,
  ],
  [
    `.#..#
.....
.....
.#..#
.....`,
    1,
  ],
  [
    `.....
.....
.##..
.##..
.....`,
    1,
  ],
  [
    `#.###
.##.#
##.##
.#.#.
.##.#`,
    1,
  ],
  [
    `#..#
.##.
.##.
#..#`,
    2,
  ],
  [
    `#...#
.....
..#.#
.....
#.#.#`,
    2,
  ],
  [
    `#...#..
.......
..#...#
.......
#...#..
.......
..#...#`,
    2,
  ],
  [
    `.##..
.##.#
.....
#.##.
..##.`,
    2,
  ],
  [
    `#.#.#
.....
#.#.#
.....
#.#.#`,
    5,
  ],
  [
    `#####
#####
#####
#####
#####`,
    30,
  ],
];

const expected2: [string, number][] = [
  [
    `#...#
.....
.....
.....
#...#`,
    1,
  ],
  [
    `.#...
....#
.....
#....
...#.`,
    1,
  ],
  [
    `..#..
.....
#...#
.....
..#..`,
    1,
  ],
  [
    `....#..
.......
#......
.......
......#
.......
..#....`,
    1,
  ],

  [
    `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
    6,
  ],

  [
    `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
    6,
  ],
  [
    `#.###
.##.#
##.##
.#.#.
.##.#`,
    5,
  ],
  [
    `#######
#######
#######
#######
#######
#######
#######`,
    196,
  ],
];

describe("day 3", () => {
  describe("expected", () => {
    for (const [k, v] of expected) test(`one ${v}`, () => expect(one(k)).toBe(v));
    for (const [k, v] of expected) test(`one alt ${v}`, () => expect(oneAlt(k)).toBe(v));
  });
  describe("expected 2", () => {
    for (const [k, v] of expected2) test(`two ${v}`, () => expect(two(k)).toBe(v));
    for (const [k, v] of expected2) test(`two alt ${v}`, () => expect(twoAlt(k)).toBe(v));
  });

  test("one", () => expect(one(mylist)).toBe(275));
  test("two", () => expect(two(mylist)).toBe(906));
  test("one (alt)", () => expect(oneAlt(mylist)).toBe(275));
  test("two (alt)", () => expect(twoAlt(mylist)).toBe(906));
});
