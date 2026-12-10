# SDK Core

**Source:** `src/index.ts`, `src/soroswap-sdk.ts` (constructor, `transformAssetList`, `getContractAddress`, `getProtocols`), `src/types/common.ts`

## Purpose

Package entry point, the `SoroswapSDK` constructor and config defaults, the shared enums every module uses, and the system reads. Blast radius is the whole package: changing the constructor, the default base URL or `SupportedNetworks` breaks every consumer.

## Gotchas & invariants

- **The API key is never validated.** Keys conventionally start with `sk_`, but nothing in `src/` checks it; a malformed key fails at the API, not at construction.
- **`getContractAddress` is the only path prefixed with `/api`** (`/api/{network}/{contractName}`). Every other method hits the bare path. Don't "normalize" it without checking the API. Contract addresses are resolved at runtime, never hardcoded in this repo.
- **`getProtocols` returns `string[]`, not `SupportedProtocols[]`.** A new server-side protocol shows up there before the enum knows it.
- **`SupportedAssetLists` values are full URLs, not slugs.** `transformAssetList` maps them to the API slugs (`soroswap`, `stellar_expert`, `lobstr`, `aqua`); any other string passes through untouched, so raw slugs also work. It is used by `quote`, `getPools` and `getAssetList`. The SDK never fetches those URLs.
- **`defaultNetwork` is not universal.** `getPools` and `getPoolByTokens` take `network` as a required positional argument and ignore it. See [liquidity-pools.md](liquidity-pools.md).
- The named `SoroswapSDK` export and the default export are the same class. Don't add a second default.
- CommonJS build only (`tsconfig.json` `"module": "commonjs"`); there is no ESM build.

## Contracts with other modules

- **`SupportedProtocols` values are the API's wire format.** The Soroswap API validates the `/quote` `protocols` field with `@IsEnum(SupportedProtocols)` imported from its own pinned `@soroswap/sdk` dependency. A new enum member here is rejected by the API until the API upgrades that dependency, and even then it doesn't mean the API routes through that venue; `getProtocols()` is the runtime source of truth.
- Removing or renaming an enum value is a breaking change for consumers and for the API.

## Testing

- Unit tests mock `axios` wholesale in `tests/setup.ts`, so nothing here exercises real serialization.
- `tests/soroswap-sdk.test.ts` pins the full `SupportedProtocols` wire-value set; update it deliberately when a venue is added.
- `transformAssetList` is covered indirectly through `quote` in `tests/quote.test.ts`.
