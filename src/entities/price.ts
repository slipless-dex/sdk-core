import { Fraction, type BigintIsh } from "./fraction.js";
import { CurrencyAmount } from "./amount.js";
import type { BaseCurrency } from "./currency.js";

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
      super(
        args.quoteAmount.numerator * args.baseAmount.denominator,
        args.baseAmount.numerator * args.quoteAmount.denominator,
      );
      this.baseCurrency = args.baseAmount.currency;
      this.quoteCurrency = args.quoteAmount.currency;
    } else {
      super(args.numerator, args.denominator);
      this.baseCurrency = args.baseCurrency;
      this.quoteCurrency = args.quoteCurrency;
    }
  }

  /** `10^baseDec / 10^quoteDec` — used to convert raw rate into human price. */
  get scalar(): Fraction {
    return new Fraction(
      10n ** BigInt(this.baseCurrency.decimals),
      10n ** BigInt(this.quoteCurrency.decimals),
    );
  }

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
