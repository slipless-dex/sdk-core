/**
 * Common math constants used across the Slipless SDK family.
 * Kept here so consumers don't redeclare them in five different packages.
 */

export const ONE = 1n;
export const ZERO = 0n;
export const TWO = 2n;
export const TEN = 10n;
export const HUNDRED = 100n;
export const THOUSAND = 1_000n;

export const ONE_E18 = 10n ** 18n;
export const TWO_96 = 1n << 96n;
export const TWO_128 = 1n << 128n;
export const TWO_160 = 1n << 160n;
export const TWO_192 = 1n << 192n;

export const MIN_INT_256 = -(1n << 255n);
export const MAX_INT_256 = (1n << 255n) - 1n;
export const MAX_UINT_256 = (1n << 256n) - 1n;

/** Basis points denominator. */
export const BPS = 10_000n;

export enum Rounding {
  /** Round toward 0 (truncate). */
  TRUNCATE = 0,
  /** Round half up. */
  HALF_UP = 1,
  /** Round half to even (banker's). */
  HALF_EVEN = 2,
  /** Round away from zero. */
  AWAY_FROM_ZERO = 3,
}

export enum TradeType {
  EXACT_INPUT = 0,
  EXACT_OUTPUT = 1,
}

/** Canonical chain identifiers we care about. */
export const ChainId = {
  MAINNET: 1,
  ARBITRUM: 42161,
  OPTIMISM: 10,
  BASE: 8453,
  POLYGON: 137,
  BNB: 56,
  AVALANCHE: 43114,
  SLIPLESS_TESTNET: 11_555,
} as const;
export type ChainIdType = (typeof ChainId)[keyof typeof ChainId];
