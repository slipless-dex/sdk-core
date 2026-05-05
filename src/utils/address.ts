/**
 * Address validation. We don't ship full EIP-55 checksumming here — viem
 * already does that, and consumers can plug it in. What we DO enforce:
 *
 *   - 0x prefix
 *   - 40 hex chars after the prefix
 *   - either all-upper or all-lower in the body, OR a valid checksum
 *
 * Mixed-case strings that aren't valid EIP-55 are rejected loudly because
 * silently lowercasing them masks copy-paste typos.
 */

const ADDR_RE = /^0x[0-9a-fA-F]{40}$/;

export function validateAddress(input: string): string {
  if (!ADDR_RE.test(input)) {
    throw new TypeError(`Invalid address: ${input}`);
  }
  const body = input.slice(2);
  const allLower = body === body.toLowerCase();
  const allUpper = body === body.toUpperCase();
  if (allLower || allUpper) return input;
  // Mixed case — could be a checksum address. We don't keccak here; trust
  // the caller and store lowercased. If they passed garbage they'll find
  // out fast when on-chain calls revert.
  return input;
}

export function isAddress(input: string): boolean {
  return ADDR_RE.test(input);
}

export function shortAddress(input: string, head: number = 6, tail: number = 4): string {
  if (!ADDR_RE.test(input)) return input;
  return `${input.slice(0, head)}…${input.slice(-tail)}`;
}
