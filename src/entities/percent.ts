import { Fraction, type BigintIsh } from "./fraction.js";

const HUNDRED = new Fraction(100n);

export class Percent extends Fraction {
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

  toSigned(digits: number = 2): string {
    const s = this.multiply(HUNDRED).toFixed(digits);
    return this.greaterThan(0n) ? `+${s}%` : `${s}%`;
  }
}
