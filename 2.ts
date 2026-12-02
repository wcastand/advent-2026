const pattern = "roygbv";
const l = pattern.length;

export function one(input: string): number {
  let i = 0;
  let j = 0;
  let n = 0;
  while (i < input.length) {
    const c = input.charAt(i);
    const x = pattern.indexOf(c);
    if (x < j) n += l - j + x;
    else if (x === j) n += l;
    else n += x - j;

    j = x;
    i++;
  }
  return n;
}

export function two(input: string): number {
  const i = input
    .split("")
    .toSorted((a, b) => (a === "r" ? -1 : b === "r" ? 1 : pattern.indexOf(b) - pattern.indexOf(a)));
  return one(i.join(""));
}
