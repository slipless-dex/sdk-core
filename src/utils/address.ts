const ADDR_RE = /^0x[0-9a-fA-F]{40}$/;

export function validateAddress(input: string): string {
  if (!ADDR_RE.test(input)) throw new TypeError(`Invalid address: ${input}`);
  return input;
}

export function isAddress(input: string): boolean {
  return ADDR_RE.test(input);
}

export function shortAddress(input: string, head: number = 6, tail: number = 4): string {
  if (!ADDR_RE.test(input)) return input;
  return `${input.slice(0, head)}…${input.slice(-tail)}`;
}
