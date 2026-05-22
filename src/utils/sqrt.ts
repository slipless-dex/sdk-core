/** Integer sqrt for bigint. Babylonian iteration. */
export function sqrtBig(value: bigint): bigint {
  if (value < 0n) throw new RangeError("sqrt of negative bigint");
  if (value < 2n) return value;
  let x0 = value;
  let x1 = (value >> 1n) + 1n;
  while (x1 < x0) {
    x0 = x1;
    x1 = (x1 + value / x1) >> 1n;
  }
  return x0;
}
