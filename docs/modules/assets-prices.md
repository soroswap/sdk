# Assets & Prices

**Source:** `src/soroswap-sdk.ts` (`getAssetList`, `getPrice`), `src/types/assets.ts`, `src/types/price.ts`

## Purpose

Read-only market metadata: curated token lists and spot prices.

## Gotchas & invariants

- **`getAssetList` returns `AssetList | AssetListInfo[]`.** TypeScript can't narrow it from the argument; callers narrow with `Array.isArray(result)`. The two branches differ only in an erased generic. With no argument the URL has no query string.
- `getAssetList` takes no network parameter; don't add one without confirming the endpoint supports it.
- **`AssetInfo` fields are all optional.** Don't assume `contract` or `decimals` are present.
- `getPrice` accepts a string or an array and always sends repeated `asset=` keys and returns an array.
- **`PriceData.price` can be `null`** for assets without market data; check before arithmetic.
- **`PriceData.timestamp` is typed `Date` but arrives as a JSON string**; wrap in `new Date(...)`. See [http-client.md](http-client.md).

## Contracts with other modules

- `SupportedAssetLists` URLs and their slug mapping live in [sdk-core.md](sdk-core.md). The same lists filter `quote` and `getPools`.
- `AssetNameSymbol` is consumed by `PoolInformation` in [liquidity-pools.md](liquidity-pools.md), not by this module's responses.

## Testing

- The asset-list and price integration tests are commented out, so there is no live coverage.
