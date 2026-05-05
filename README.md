<div align="center">
  <a href="https://slipless.xyz">
    <img src=".github/logo.svg" width="140" alt="Slipless" />
  </a>
</div>

<h1 align="center">@slipless/sdk-core</h1>

<p align="center"><strong>Core primitives shared by every Slipless TypeScript package — Token, Currency, Price, Fraction.</strong></p>

<p align="center">
  <a href="https://github.com/slipless-dex/sdk-core/actions"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/slipless-dex/sdk-core/ci.yml?branch=main&style=flat-square&color=5cd8ff&label=ci"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-MIT-ff6bdb?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/@slipless/sdk-core"><img alt="npm" src="https://img.shields.io/npm/v/@slipless/sdk-core?style=flat-square&color=b965ff&label=npm"></a>
</p>

<p align="center">
  <a href="https://slipless.xyz">Site</a> &middot;
  <a href="https://app.slipless.xyz">App</a> &middot;
  <a href="https://docs.slipless.xyz">Docs</a> &middot;
  <a href="https://twitter.com/slipless">Twitter</a>
</p>

---

Core primitives shared by every other Slipless TypeScript package: `Currency`, `Token`, `NativeAsset`, `CurrencyAmount`, `Price`, `Fraction`, `Percent`. Zero runtime deps.

```bash
npm install @slipless/sdk-core
```

## Why a separate package?

`v2-sdk`, `v3-sdk`, `router-sdk`, and `widgets` all need a common notion of a token, a price, and a fractional amount. Inlining those types into each one means three drift problems and three independent bugs. Keeping them here means one source of truth and a published version every consumer pins.

## Quick reference

```ts
import { Token, CurrencyAmount, Price, Percent } from "@slipless/sdk-core";

const WETH = new Token({
  chainId: 1,
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
  decimals: 18,
  symbol: "WETH",
});

const oneEth = CurrencyAmount.fromRawAmount(WETH, 10n ** 18n);
console.log(oneEth.toExact()); // "1.000000000000000000"

const slippage = new Percent(50, 10_000); // 0.5%
console.log(slippage.toFixed(2));         // "0.50%"
```

## Design notes

- **No floats.** Everything is bigint-rational. `Fraction.toFixed` uses half-up rounding; `toSignificant` is the only place we touch `Number`, and only for display.
- **Currencies are structurally equal.** Always `a.equals(b)`, never `a === b`. Tokens compared by `chainId + address` (lowercased), natives by `chainId`.
- **`Price` accounts for both decimals.** Internally it tracks the raw rate; `toFixed` and `quote()` apply `10^(base.dec - quote.dec)` so callers see a real human price.

## License

MIT © Slipless Labs
