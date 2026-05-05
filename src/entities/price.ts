import { Fraction, type BigintIsh } from "./fraction.js";
import { CurrencyAmount } from "./amount.js";
import type { BaseCurrency } from "./currency.js";

/**
 * A `Price` is "X of `quote` per 1 of `base`" — i.e. how much quote you get
 * for one base unit. Internally stored at the smallest-unit level so
 * arithmetic stays exact.
 *
 * The displayed price (e.g. "$3 000 per ETH") accounts for both currencies'
 * decimals via the `scalar` accessor.
 */
export class Price<TBase extends BaseCurrency, TQuote extends BaseCurrency> extends Fraction {
  readonly baseCurrency: TBase;
  readonly quoteCurrency: TQuote;

  constructor(args: {
    baseAmount: CurrencyAmount<TBase>;
    quoteAmount: CurrencyAmount<TQuote>;
  });
  constructor(args: {
    baseCurrency: TBase;
    quoteCurrency: TQuote;
    denominator: BigintIsh;
    numerator: BigintIsh;
  });
  constructor(args:
    | { baseAmount: CurrencyAmount<TBase>; quoteAmount: CurrencyAmount<TQuote> }
    | { baseCurrency: TBase; quoteCurrency: TQuote; denominator: BigintIsh; numerator: BigintIsh },
  ) {
    if ("baseAmount" in args) {
      super(args.quoteAmount.numerator * args.baseAmount.denominator, args.baseAmount.numerator * args.quoteAmount.denominator);
      this.baseCurrency = args.baseAmount.currency;
      this.quoteCurrency = args.quoteAmount.currency;
    } else {
      super(args.numerator, args.denominator);
      this.baseCurrency = args.baseCurrency;
      this.quoteCurrency = args.quoteCurrency;
    }
  }

  /**
   * Convert to a human-readable rate that accounts for both decimals.
   *   raw rate × 10^(base.dec - quote.dec)
   */
  get scalar(): Fraction {
    return new Fraction(
      10n ** BigInt(this.baseCurrency.decimals),
      10n ** BigInt(this.quoteCurrency.decimals),
    );
  }

  /** Convert a base amount into the corresponding quote amount. */
  quote(baseAmount: CurrencyAmount<TBase>): CurrencyAmount<TQuote> {
    if (!baseAmount.currency.equals(this.baseCurrency)) {
      throw new Error("Price.quote: base currency mismatch");
    }
    const result = super.multiply(baseAmount);
    return CurrencyAmount.fromFractionalAmount(this.quoteCurrency, result.numerator, result.denominator);
  }

  invert(): Price<TQuote, TBase> {
    return new Price<TQuote, TBase>({
      baseCurrency: this.quoteCurrency,
      quoteCurrency: this.baseCurrency,
      numerator: this.denominator,
      denominator: this.numerator,
    });
  }

  /**
   * Decimal display, accounting for decimals. e.g. an internal numerator/denom
   * representing wei-per-USDC-min comes out as "3000.00".
   */
  override toFixed(digits: number = 4): string {
    return this.adjustForDecimals().toFixed(digits);
  }

  override toSignificant(sig: number = 6): string {
    return this.adjustForDecimals().toSignificant(sig);
  }

  private adjustForDecimals(): Fraction {
    return super.multiply(this.scalar);
  }
}
