/**
 * `Currency` is the base class for any tradeable asset. Concrete subclasses:
 *   - `Token`       — ERC-20 deployed at an address
 *   - `NativeAsset` — chain-native (ETH, MATIC, …)
 *
 * Equality is structural, not referential: same chainId + address (or `isNative`
 * flag) means the same currency. Code that compares currencies should always
 * use `.equals(other)` rather than `===`.
 */

import { validateAddress } from "../utils/address.js";

export abstract class BaseCurrency {
  abstract readonly isNative: boolean;
  abstract readonly isToken: boolean;
  readonly chainId: number;
  readonly decimals: number;
  readonly symbol: string;
  readonly name: string;

  protected constructor(args: { chainId: number; decimals: number; symbol: string; name: string }) {
    if (!Number.isInteger(args.chainId) || args.chainId < 0) {
      throw new RangeError(`chainId must be a non-negative integer (got ${args.chainId})`);
    }
    if (!Number.isInteger(args.decimals) || args.decimals < 0 || args.decimals > 255) {
      throw new RangeError(`decimals must be in [0, 255] (got ${args.decimals})`);
    }
    this.chainId = args.chainId;
    this.decimals = args.decimals;
    this.symbol = args.symbol;
    this.name = args.name;
  }

  abstract equals(other: BaseCurrency): boolean;

  /**
   * The wrapped representation of the currency. Native ETH ↔ WETH, etc.
   * Tokens return themselves. Subclasses override.
   */
  abstract wrapped(): Token;
}

export class Token extends BaseCurrency {
  override readonly isNative = false as const;
  override readonly isToken = true as const;
  /** Lowercased, EIP-55-validated address. */
  readonly address: string;

  constructor(args: {
    chainId: number;
    address: string;
    decimals: number;
    symbol: string;
    name?: string;
  }) {
    super({
      chainId: args.chainId,
      decimals: args.decimals,
      symbol: args.symbol,
      name: args.name ?? args.symbol,
    });
    this.address = validateAddress(args.address).toLowerCase();
  }

  equals(other: BaseCurrency): boolean {
    if (other.isNative) return false;
    const o = other as Token;
    return this.chainId === o.chainId && this.address === o.address;
  }

  /** Sort tokens canonically by address for pair construction. */
  sortsBefore(other: Token): boolean {
    if (this.chainId !== other.chainId) {
      throw new Error("sortsBefore: tokens are on different chains");
    }
    if (this.address === other.address) {
      throw new Error("sortsBefore: tokens are equal");
    }
    return this.address < other.address;
  }

  override wrapped(): Token {
    return this;
  }
}

export class NativeAsset extends BaseCurrency {
  override readonly isNative = true as const;
  override readonly isToken = false as const;
  private readonly wrappedToken: Token;

  constructor(args: {
    chainId: number;
    decimals: number;
    symbol: string;
    name: string;
    wrappedToken: Token;
  }) {
    super(args);
    this.wrappedToken = args.wrappedToken;
  }

  equals(other: BaseCurrency): boolean {
    if (!other.isNative) return false;
    return other.chainId === this.chainId;
  }

  override wrapped(): Token {
    return this.wrappedToken;
  }
}

export type Currency = Token | NativeAsset;
