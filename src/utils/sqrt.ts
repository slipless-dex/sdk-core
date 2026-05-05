/**
 * Babylonian sqrt for bigint. Used by AMM math; pulled out here so v2-sdk
 * and v3-sdk don't each maintain their own copy.
 */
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
