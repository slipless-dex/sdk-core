import { Fraction, type BigintIsh } from "./fraction.js";

const HUNDRED = new Fraction(100n);

/**
 * `Percent` is a Fraction whose canonical representation is in hundredths,
 * so `new Percent(5, 100)` reads as "5%". Inherits all Fraction ops; only
 * the string formatters differ.
 */
export class Percent extends Fraction {
  /** Branding to distinguish from a raw Fraction at the type level. */
  readonly isPercent = true;

  constructor(numerator: BigintIsh, denominator: BigintIsh = 1n) {
    super(numerator, denominator);
  }

  override toFixed(digits: number = 2): string {
    return this.multiply(HUNDRED).toFixed(digits) + "%";
  }
  override toSignificant(sig: number = 5): string {
    return this.multiply(HUNDRED).toSignificant(sig) + "%";
  }

  /** "+1.23%" / "−4.56%" — used in PnL displays. */
  toSigned(digits: number = 2): string {
    const s = this.multiply(HUNDRED).toFixed(digits);
    if (this.greaterThan(0n)) return `+${s}%`;
    if (this.lessThan(0n)) return `${s}%`; // already prefixed with -
    return `${s}%`;
  }
}
