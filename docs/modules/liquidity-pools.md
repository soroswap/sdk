# Liquidity & Pools

**Source:** `src/soroswap-sdk.ts` (`getPools`, `getPoolByTokens`, `addLiquidity`, `removeLiquidity`, `getUserPositions`), `src/types/pools.ts`

## Purpose

Pool reads, liquidity add/remove (returning unsigned XDR to submit with [`send()`](trading.md)), and a user's LP positions.

## Gotchas & invariants

- **`network` is required and positional on both pool reads.** `getPools(network, protocols, assetList?)` and `getPoolByTokens(a, b, network, protocols)` never consult `defaultNetwork`; the liquidity methods do. This asymmetry is the easiest mistake here.
- The argument is `protocols` (plural) but the query key is `protocol`, repeated per value.
- `getPoolByTokens` returns `Pool[]`, not a single pool. Asset addresses go into the path unencoded.
- **`Pool.involvesAsset()` does not exist at runtime.** The interface declares it, but responses are plain parsed JSON and nothing hydrates them into a class. It only works in unit tests, whose mocks supply a `jest.fn()` for it.
- **Request amounts are `bigint`, `slippageBps` is a `string`.** `README.md` passes string amounts, which don't type-check against the current interfaces.
- **Response `bigint` fields (reserves, `minAmountA/B`, positions) arrive as JSON** strings or numbers; see [http-client.md](http-client.md).
- `addLiquidity`/`removeLiquidity` are passthrough POSTs: no client-side ratio or slippage math. Read the pool and match its ratio before calling; nothing in this repo enforces it.
- `PoolInformation` (inside `UserPositionResponse`) is not exported, and its `tokenA`/`tokenB` are `AssetNameSymbol` objects, not address strings like `Pool`'s.

## Contracts with other modules

- The returned `xdr` is submitted through `send()` in [trading.md](trading.md); its result can be an add- or remove-liquidity result.

## Testing

- Unit-test pool mocks are hand-built objects (including the fake `involvesAsset`). The specific-token-pair integration test is commented out.
