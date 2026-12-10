# Balances

**Source:** `src/soroswap-sdk.ts` (`getBalances`, `getTokenBalance`), `src/types/balances.ts`

## Purpose

Read-only wallet balances, whole wallet or one token. Nothing else in `src/` consumes these responses.

## Gotchas & invariants

- **No tests.** Neither `getBalances` nor `getTokenBalance` appears under `tests/`. Treat changes here as unverified until you add coverage.
- **`amount` vs `available`.** For XLM, `available` subtracts base and subentry reserves. Use `available` for anything spendable.
- **All amounts are `string`**, not `bigint` (unlike pools and quotes). Use `BigInt(rawAmount)` for exact math, never `parseFloat`.
- **`issuer` is `null` for native XLM and pure Soroban tokens.** Key maps on `contract`, which is always present.
- `tokenAddress` accepts a contract id or `CODE:ISSUER`, interpolated into the path unencoded (see [http-client.md](http-client.md)).
- `README.md` has no balances section; it is not a source of truth here.

## Testing

- Follow the house pattern: replace `(sdk as any).httpClient.get` with a `jest.fn()` and assert on the exact URL. URL construction is the only logic in these methods.
