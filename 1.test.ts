import { describe, expect, test } from "bun:test";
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

describe("day 1", () => {
  describe("expected", () => {
    test("one", () => {
      const d = one(list);
      expect(d).toContainAllValues([76, 57, 43]);
      expect(d.reduce((acc, n) => acc * n, 1)).toBe(186276);
    });
    test("two", () => {
      const d2 = two(list);
      expect(d2).toContainAllValues([45, 78, 55]);
      expect(d2.reduce((acc, n) => acc * n, 1)).toBe(193050);
    });

    test("alt one", () => {
      const d = oneAlt(list);
      expect(d).toContainAllValues([76, 57, 43]);
      expect(d.reduce((acc, n) => acc * n, 1)).toBe(186276);
    });
    test("alt two", () => {
      const d2 = twoAlt(list);
      expect(d2).toContainAllValues([45, 78, 55]);
      expect(d2.reduce((acc, n) => acc * n, 1)).toBe(193050);
    });
  });

  test("one", () => expect(one(mylist).reduce((acc, n) => acc * n, 1)).toBe(687028804));
  test("two", () => expect(two(mylist).reduce((acc, n) => acc * n, 1)).toBe(312967830));
  test("one alt", () => expect(oneAlt(mylist).reduce((acc, n) => acc * n, 1)).toBe(687028804));
  test("two alt", () => expect(twoAlt(mylist).reduce((acc, n) => acc * n, 1)).toBe(312967830));
});
