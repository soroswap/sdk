# HTTP Client

**Source:** `src/clients/http-client.ts`

## Purpose

Axios wrapper every `SoroswapSDK` method goes through: Bearer auth, BigInt request serialization, error unwrapping and query-string building. `HttpClient` is publicly exported from `src/index.ts`, so a behavior change here is a breaking change for consumers, not an internal refactor.

## Gotchas & invariants

- **HTTP-error rejections are not `Error` objects.** The response interceptor rejects with `error.response.data`, the raw API body. `catch (e) { e.message }` reads `undefined` on any 4xx/5xx. Only network and timeout failures reject with the original axios `Error`. `README.md` shows the `e.message` anti-pattern.
- **Serialization is one-way.** `transformRequest` turns `bigint` into decimal strings on the way out; there is no `transformResponse` or reviver anywhere in `src/`. Response fields typed `bigint` (`Pool.reserveA`, `QuoteResponse.amountIn`, `LiquidityResponse.minAmountA`, ...) are compile-time claims only: at runtime they are whatever `JSON.parse` produced. Wrap in `BigInt(...)` before arithmetic.
- `transformRequest` replaces axios's default and `JSON.stringify`s any non-null object. `FormData` or streams would be mangled; this client is JSON only.
- The API key is baked into the axios instance at construction. No per-call override, no refresh path.
- `get`/`post` return `response.data`, never the axios response, so headers and status are not reachable by callers.
- **`buildUrlWithQuery`:** drops `undefined` and `null` but keeps `''` (sent as `key=`; pinned by a test, so intentional). Arrays expand to repeated keys (`protocol=a&protocol=b`). Keys and values are `encodeURIComponent`d. No surviving params means no `?` at all.
- **Path segments are never encoded.** Only query values go through `encodeURIComponent`; callers interpolate addresses into the path raw (`/pools/${assetA}/${assetB}`, `/balances/${walletAddress}/${tokenAddress}`). An identifier containing `/` or `?` would break the URL.

## Contracts with other modules

- Every other module depends on the BigInt replacer: request types declare `bigint` amounts that would make `JSON.stringify` throw without it.
- `axios` is the package's only runtime dependency.

## Testing

- `tests/http-client.test.ts` mocks `axios.create`, so the registered `transformRequest` and interceptor never run. The "BigInt serialization" test only asserts `post` received the original object, and the error tests reject with plain `Error`s. The `error.response.data` branch, the one consumers actually hit, and the BigInt replacer are untested.
