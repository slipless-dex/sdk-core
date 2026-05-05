import { Fraction, type BigintIsh } from "./fraction.js";
import type { BaseCurrency, Currency } from "./currency.js";

/**
 * A `CurrencyAmount` ties a Fraction to a specific Currency, ensuring
 * arithmetic between two amounts of *different* currencies fails fast.
 */
export class CurrencyAmount<T extends BaseCurrency = Currency> extends Fraction {
  readonly currency: T;

  /** Internal: prefer `fromRawAmount` / `fromFractional` for clarity. */
  protected constructor(currency: T, numerator: BigintIsh, denominator: BigintIsh = 1n) {
    super(numerator, denominator);
    this.currency = currency;
  }

  /** Construct from an integer amount in the currency's smallest unit. */
  static fromRawAmount<T extends BaseCurrency>(currency: T, raw: BigintIsh): CurrencyAmount<T> {
    return new CurrencyAmount(currency, raw, 1n);
  }

  /** Construct from a fractional amount — use when amounts arise from math. */
  static fromFractionalAmount<T extends BaseCurrency>(
    currency: T,
    numerator: BigintIsh,
    denominator: BigintIsh,
  ): CurrencyAmount<T> {
    return new CurrencyAmount(currency, numerator, denominator);
  }

  override add(other: CurrencyAmount<T>): CurrencyAmount<T> {
    this.assertSameCurrency(other);
    const sum = super.add(other);
    return CurrencyAmount.fromFractionalAmount(this.currency, sum.numerator, sum.denominator);
  }

  override subtract(other: CurrencyAmount<T>): CurrencyAmount<T> {
    this.assertSameCurrency(other);
    const diff = super.subtract(other);
    return CurrencyAmount.fromFractionalAmount(this.currency, diff.numerator, diff.denominator);
  }

  override multiply(other: BigintIsh | Fraction): CurrencyAmount<T> {
    const m = super.multiply(other);
    return CurrencyAmount.fromFractionalAmount(this.currency, m.numerator, m.denominator);
  }

  override divide(other: BigintIsh | Fraction): CurrencyAmount<T> {
    const d = super.divide(other);
    return CurrencyAmount.fromFractionalAmount(this.currency, d.numerator, d.denominator);
  }

  /** Raw integer amount, rounded down. */
  get raw(): bigint {
    return this.quotient;
  }

  /** Decimal-string amount in the human-facing unit (e.g. ETH not wei). */
  toExact(): string {
    return this.toFixed(this.currency.decimals);
  }

  private assertSameCurrency(other: CurrencyAmount<T>): void {
    if (!this.currency.equals(other.currency)) {
      throw new Error(
        `CurrencyAmount: mismatched currencies ${this.currency.symbol} vs ${other.currency.symbol}`,
      );
    }
  }
}
