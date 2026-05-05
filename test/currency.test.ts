import { describe, expect, it } from "vitest";
import { Token, NativeAsset, CurrencyAmount, Price } from "../src/index.js";

const WETH = new Token({
  chainId: 1,
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
  decimals: 18,
  symbol: "WETH",
});
const USDC = new Token({
  chainId: 1,
  address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  decimals: 6,
  symbol: "USDC",
});

describe("Token", () => {
  it("stores lowercased address", () => {
    expect(WETH.address).toBe("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2");
  });
  it("equals by chainId + address", () => {
    const same = new Token({ ...WETH, address: WETH.address.toUpperCase().replace("0X", "0x") });
    expect(WETH.equals(same)).toBe(true);
  });
  it("rejects malformed addresses", () => {
    expect(() => new Token({ chainId: 1, address: "0xnope", decimals: 18, symbol: "X" })).toThrow();
  });
  it("sortsBefore is consistent", () => {
    expect(USDC.sortsBefore(WETH)).toBe(true);
    expect(WETH.sortsBefore(USDC)).toBe(false);
  });
});

describe("NativeAsset", () => {
  it("wraps to a token", () => {
    const ETH = new NativeAsset({ chainId: 1, decimals: 18, symbol: "ETH", name: "Ether", wrappedToken: WETH });
    expect(ETH.wrapped().equals(WETH)).toBe(true);
  });
});

describe("CurrencyAmount", () => {
  it("rejects mixed-currency add", () => {
    const a = CurrencyAmount.fromRawAmount(WETH, 1n);
    const b = CurrencyAmount.fromRawAmount(USDC, 1n);
    expect(() => a.add(b as never)).toThrow();
  });
});

describe("Price", () => {
  it("inverts and quotes", () => {
    // 1 WETH = 3000 USDC. baseAmount=1e18 wei WETH, quoteAmount=3000e6 USDC.
    const price = new Price({
      baseAmount: CurrencyAmount.fromRawAmount(WETH, 10n ** 18n),
      quoteAmount: CurrencyAmount.fromRawAmount(USDC, 3000n * 10n ** 6n),
    });
    expect(price.toFixed(2)).toBe("3000.00");
    const inv = price.invert();
    expect(inv.baseCurrency.symbol).toBe("USDC");
    expect(inv.quoteCurrency.symbol).toBe("WETH");
  });
});
