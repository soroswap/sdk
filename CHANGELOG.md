# Changelog

All notable changes to the Soroswap SDK will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.5.1] - Unreleased

### Added

#### New Protocols
- `CURVE`: Curve StableSwap protocol support (`SupportedProtocols.CURVE = 'curve'`). The API only accepts `curve` in `protocols` once it runs this SDK version; use `getProtocols()` to check whether a network currently routes through it.

#### Minimum of your own
- `QuoteRequest.minAmountOut?: bigint`: the least that an `EXACT_IN` trade may bring. `quote()` tightens `slippageBps` until `otherAmountThreshold` reaches it, and throws `QuoteBelowMinimumError` when the best route brings less. The API request does not change

### Documentation
- Per-module living docs under `docs/modules/`, rewritten `CLAUDE.md`, and `README.md`/skill updates (`getContractAddress('aggregator')` returns aggregator v3; `send()` examples no longer pass the removed LaunchTube argument). No code changes beyond `CURVE`.

## [0.5.0] - 2026-08-11

### Added

#### New Protocols
- `SUSHI`: Sushi protocol support
- `COMET`: Comet protocol support (previously commented out in `SupportedProtocols`)

#### Distribution Return Type
- `poolIds?: string[]` field added to `DistributionReturn` interface for pool identifier tracking

## [0.4.0] - 2026-04-08

### Added

#### Balances Methods
- `getBalances(walletAddress, network?)` - Fetch all token balances for a wallet
- `getTokenBalance(walletAddress, tokenAddress, network?)` - Fetch a specific token balance
- New types: `BalanceAssetInfo`, `TokenBalance`, `BalancesResponse`, `SingleBalanceResponse`

#### Send Response Types
- `SendTransactionResponse` - Unified response type for `send()` method
- `TransactionResult` - Discriminated union for parsed results:
  - `SwapResult` - `{ type: 'swap', amountIn, amountOut, intermediateAmounts? }`
  - `AddLiquidityResult` - `{ type: 'add_liquidity', amountA, amountB, shares }`
  - `RemoveLiquidityResult` - `{ type: 'remove_liquidity', amountA, amountB }`
  - `UnknownResult` - `{ type: 'unknown', value }`

### Changed

#### `send()` Method
- Return type changed from `Promise<any>` to `Promise<SendTransactionResponse>`
- Response is now fully typed with parsed transaction results

**Usage:**
```typescript
const response = await sdk.send(signedXdr);

// Type-safe access
console.log(response.txHash);
console.log(response.success);

// Discriminated union for results
if (response.result?.type === 'swap') {
  console.log(`Swapped ${response.result.amountIn} for ${response.result.amountOut}`);
} else if (response.result?.type === 'add_liquidity') {
  console.log(`Added liquidity, received ${response.result.shares} LP tokens`);
}
```

### Removed
- LaunchTube support removed from `send()` method and `SendRequest` interface
- `launchtube` parameter removed from `send()` — signature is now `send(xdr, network?)`
- `'launchtube'` removed from `submissionMethod` union type

### Breaking Changes
- `send()` return type is now `Promise<SendTransactionResponse>` instead of `Promise<any>`
- Consumers relying on raw response fields (`hash`, `status`, `returnValue`) must update to new field names (`txHash`, `success`, `result`)
