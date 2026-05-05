/**
 * Lossless rational number. Inspired by Uniswap's `Fraction`, ported to
 * native bigint so we don't depend on JSBI.
 *
 * Every binary op returns a NEW Fraction; instances are conceptually
 * immutable. `quotient` does integer division (rounding toward zero);
 * `toFixed` and `toSignificant` return decimal-string representations.
 */

export type BigintIsh = bigint | number | string;

const ZERO = 0n;
const ONE = 1n;

function toBigInt(x: BigintIsh): bigint {
  if (typeof x === "bigint") return x;
  if (typeof x === "number") {
    if (!Number.isInteger(x)) throw new TypeError(`Fraction: ${x} not integer`);
    return BigInt(x);
  }
  return BigInt(x);
}

export class Fraction {
  readonly numerator: bigint;
  readonly denominator: bigint;

  constructor(numerator: BigintIsh, denominator: BigintIsh = ONE) {
    const num = toBigInt(numerator);
    const den = toBigInt(denominator);
    if (den === ZERO) throw new RangeError("Fraction: denominator is zero");
    // Normalise sign: denominator is always positive.
    if (den < ZERO) {
      this.numerator = -num;
      this.denominator = -den;
    } else {
      this.numerator = num;
      this.denominator = den;
    }
  }

  static from(value: BigintIsh | Fraction): Fraction {
    return value instanceof Fraction ? value : new Fraction(value);
  }

  /** Floor(num/den). Loses precision; use sparingly. */
  get quotient(): bigint {
    return this.numerator / this.denominator;
  }

  /** Remainder of the integer division. */
  get remainder(): Fraction {
    return new Fraction(this.numerator % this.denominator, this.denominator);
  }

  invert(): Fraction {
    return new Fraction(this.denominator, this.numerator);
  }

  add(other: BigintIsh | Fraction): Fraction {
    const o = Fraction.from(other);
    if (this.denominator === o.denominator) {
      return new Fraction(this.numerator + o.numerator, this.denominator);
    }
    return new Fraction(
      this.numerator * o.denominator + o.numerator * this.denominator,
      this.denominator * o.denominator,
    );
  }

  subtract(other: BigintIsh | Fraction): Fraction {
    const o = Fraction.from(other);
    if (this.denominator === o.denominator) {
      return new Fraction(this.numerator - o.numerator, this.denominator);
    }
    return new Fraction(
      this.numerator * o.denominator - o.numerator * this.denominator,
      this.denominator * o.denominator,
    );
  }

  multiply(other: BigintIsh | Fraction): Fraction {
    const o = Fraction.from(other);
    return new Fraction(this.numerator * o.numerator, this.denominator * o.denominator);
  }

  divide(other: BigintIsh | Fraction): Fraction {
    const o = Fraction.from(other);
    return new Fraction(this.numerator * o.denominator, this.denominator * o.numerator);
  }

  lessThan(other: BigintIsh | Fraction): boolean {
    const o = Fraction.from(other);
    return this.numerator * o.denominator < o.numerator * this.denominator;
  }
  equalTo(other: BigintIsh | Fraction): boolean {
    const o = Fraction.from(other);
    return this.numerator * o.denominator === o.numerator * this.denominator;
  }
  greaterThan(other: BigintIsh | Fraction): boolean {
    const o = Fraction.from(other);
    return this.numerator * o.denominator > o.numerator * this.denominator;
  }

  /** Decimal string with `digits` after the point. Half-up rounding. */
  toFixed(digits: number): string {
    if (digits < 0 || !Number.isInteger(digits)) {
      throw new RangeError(`toFixed: digits must be a non-negative integer (got ${digits})`);
    }
    const negative = this.numerator < ZERO;
    const abs = negative ? -this.numerator : this.numerator;
    const scale = 10n ** BigInt(digits);
    // Half-up rounding: add denominator/2 before division.
    const scaled = (abs * scale + this.denominator / 2n) / this.denominator;
    const intPart = scaled / scale;
    const fracPart = scaled % scale;
    const fracStr = digits === 0 ? "" : "." + fracPart.toString().padStart(digits, "0");
    return `${negative ? "-" : ""}${intPart.toString()}${fracStr}`;
  }

  /** Decimal string with at least `sig` significant figures. */
  toSignificant(sig: number): string {
    if (sig <= 0) throw new RangeError("toSignificant: sig must be positive");
    if (this.numerator === ZERO) return "0";
    const negative = this.numerator < ZERO;
    const abs = negative ? -this.numerator : this.numerator;
    // Round to `sig` significant digits via floating-point — fine because
    // sig is small (typically ≤ 6) and we never use the result for math.
    const num = Number(abs) / Number(this.denominator);
    if (!Number.isFinite(num)) return this.toFixed(sig);
    const rounded = Number(num.toPrecision(sig));
    return negative ? `-${rounded}` : `${rounded}`;
  }

  toString(): string {
    return `${this.numerator.toString()}/${this.denominator.toString()}`;
  }
}
