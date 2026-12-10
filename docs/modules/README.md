# Module docs

One doc per module, read only the one you are about to change. Rules: the "Module docs" section of `CLAUDE.md`.

| Doc | Source | One line |
|---|---|---|
| [sdk-core.md](sdk-core.md) | `src/index.ts`, `src/soroswap-sdk.ts` (constructor, system reads), `src/types/common.ts` | Exports, config defaults, shared enums, asset-list transform |
| [http-client.md](http-client.md) | `src/clients/http-client.ts` | Axios wrapper: auth, BigInt serialization, errors, query strings |
| [trading.md](trading.md) | `src/soroswap-sdk.ts` (`quote`, `build`, `send`), `src/types/quote.ts`, `src/types/send.ts` | Swap flow: quote, build, send |
| [liquidity-pools.md](liquidity-pools.md) | `src/soroswap-sdk.ts` (pool and liquidity methods), `src/types/pools.ts` | Pool reads, liquidity add/remove, positions |
| [assets-prices.md](assets-prices.md) | `src/soroswap-sdk.ts` (`getAssetList`, `getPrice`), `src/types/assets.ts`, `src/types/price.ts` | Asset lists and spot prices |
| [balances.md](balances.md) | `src/soroswap-sdk.ts` (`getBalances`, `getTokenBalance`), `src/types/balances.ts` | Wallet balance reads |
