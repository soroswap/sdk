# Trading

**Source:** `src/soroswap-sdk.ts` (`quote`, `build`, `send`), `src/types/quote.ts`, `src/types/send.ts`

## Purpose

The swap flow: `quote()` prices a trade, `build()` turns the quote into an unsigned XDR, `send()` submits the signed XDR. The SDK never signs; signing happens outside it, between `build()` and `send()`, and `@stellar/stellar-sdk` is not a dependency.

## Gotchas & invariants

- **`send()` is `(xdr, network?)`.** A boolean or number in the second position silently becomes the network query value. `README.md` and `examples/frontend-widget/README.md` still pass a second non-network argument.
- **`QuoteRequest.amount` must be a real `bigint`.** It only serializes because of `HttpClient`'s replacer; a cast `number` loses precision above 2^53.
- **`slippageBps` is a `number` on `QuoteRequest`** but a `string` on the liquidity requests. `README.md` and `examples/backend-example.js` pass `'50'` to `quote`, which is wrong for this type.
- **`minAmountOut` never reaches the API.** `quote()` takes it out of the request and enforces it with `slippageBps`, which can cost a second request. It throws `QuoteBelowMinimumError` when the best route brings less, and works only with `EXACT_IN`.
- **Pass the exact `QuoteResponse` to `build()`.** `build` forwards `quote` verbatim with no transformation, so whatever you send is what the API sees.
- `quote` shallow-copies the request before rewriting `assetList`, so the caller's array is untouched but nested objects are shared.
- **`QuoteResponse` amounts are typed `bigint` but arrive as JSON** strings or numbers; see [http-client.md](http-client.md).
- **Narrow on `tradeType` before touching `rawTrade`.** `QuoteResponse` is a union keyed on `tradeType`; `rawTrade` is either a Soroban trade (path or distribution variant, mutually exclusive via `never`) or `HorizonStrictPaths` for SDEX routes. `README.md` narrows to an `ExactInBuildTradeReturn` type and reads `quote.trade.expectedAmountOut`; neither exists in `src/types/`.
- `GaslessTrustlineType` has only `CREATE`; `REMOVE` is commented out.

## Contracts with other modules

- `send()` also submits the XDR from `addLiquidity`/`removeLiquidity`; `SendTransactionResponse.result` is a union discriminated on `type` (swap, add liquidity, remove liquidity, unknown) and can be `null`.
- `QuoteRequest.protocols` is validated by the API against its pinned `SupportedProtocols`; see [sdk-core.md](sdk-core.md).

## Testing

- Unit tests replace `(sdk as any).httpClient.post` with a `jest.fn()` and assert on the URL and body.
- The integration quote test needs `SOROSWAP_API_KEY`. No test submits a real transaction through `send()`.
