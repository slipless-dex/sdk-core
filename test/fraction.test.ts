import { describe, expect, it } from "vitest";
import { Fraction } from "../src/entities/fraction.js";

describe("Fraction", () => {
  it("rejects denominator zero", () => {
    expect(() => new Fraction(1, 0)).toThrow(/denominator/);
  });
  it("normalises sign onto numerator", () => {
    const f = new Fraction(1, -2);
    expect(f.numerator).toBe(-1n);
    expect(f.denominator).toBe(2n);
  });
  it("adds with different denominators", () => {
    const r = new Fraction(1, 3).add(new Fraction(1, 6));
    expect(r.equalTo(new Fraction(1, 2))).toBe(true);
  });
  it("multiplies and divides", () => {
    expect(new Fraction(2).multiply(new Fraction(3, 4)).equalTo(new Fraction(3, 2))).toBe(true);
    expect(new Fraction(3, 4).divide(new Fraction(1, 2)).equalTo(new Fraction(3, 2))).toBe(true);
  });
  it("toFixed rounds half up", () => {
    expect(new Fraction(1, 2).toFixed(0)).toBe("1");
    expect(new Fraction(1, 4).toFixed(2)).toBe("0.25");
    expect(new Fraction(2, 3).toFixed(4)).toBe("0.6667");
  });
  it("toFixed handles negatives", () => {
    expect(new Fraction(-1, 2).toFixed(2)).toBe("-0.50");
  });
  it("invert", () => {
    expect(new Fraction(3, 7).invert().equalTo(new Fraction(7, 3))).toBe(true);
  });
});
