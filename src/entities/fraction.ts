export type BigintIsh = bigint | number | string;

const ZERO = 0n;
const ONE = 1n;

function toBig(x: BigintIsh): bigint {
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
    const num = toBig(numerator);
    const den = toBig(denominator);
    if (den === ZERO) throw new RangeError("Fraction: denominator is zero");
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

  get quotient(): bigint {
    return this.numerator / this.denominator;
  }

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

  /** Half-up rounding, sign-symmetric. */
  toFixed(digits: number): string {
    if (digits < 0 || !Number.isInteger(digits)) {
      throw new RangeError(`toFixed: digits must be a non-negative integer (got ${digits})`);
    }
    const negative = this.numerator < ZERO;
    const abs = negative ? -this.numerator : this.numerator;
    const scale = 10n ** BigInt(digits);
    const scaled = (abs * scale + this.denominator / 2n) / this.denominator;
    const int = scaled / scale;
    const frac = scaled % scale;
    const fracStr = digits === 0 ? "" : "." + frac.toString().padStart(digits, "0");
    return `${negative ? "-" : ""}${int}${fracStr}`;
  }

  toSignificant(sig: number): string {
    if (sig <= 0) throw new RangeError("toSignificant: sig must be positive");
    if (this.numerator === ZERO) return "0";
    const negative = this.numerator < ZERO;
    const abs = negative ? -this.numerator : this.numerator;
    const num = Number(abs) / Number(this.denominator);
    if (!Number.isFinite(num)) return this.toFixed(sig);
    const rounded = Number(num.toPrecision(sig));
    return negative ? `-${rounded}` : `${rounded}`;
  }

  toString(): string {
    return `${this.numerator}/${this.denominator}`;
  }
}
