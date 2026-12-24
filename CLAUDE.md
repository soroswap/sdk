# @soroswap/sdk

Public npm client for the Soroswap REST API: one class, `SoroswapSDK`, over a thin axios wrapper.
It computes no routes, holds no contract addresses (`getContractAddress` asks the API) and never
signs: `build`, `addLiquidity` and `removeLiquidity` return unsigned XDR for the caller to sign and
pass to `send`.

## Commands

```bash
pnpm install                     # also builds dist/ (prepare)
pnpm exec tsc --noEmit           # typecheck src/; ts-jest typechecks the tests
pnpm test                        # unit tests, axios mocked, offline
pnpm test tests/quote.test.ts    # one file
pnpm exec eslint 'src/**/*.ts'   # lint everything
pnpm run test:integration        # calls the live mainnet API, needs SOROSWAP_API_KEY in .env
```

- `pnpm run lint` leaves its glob unquoted, so the shell expands it and `src/soroswap-sdk.ts` and
  `src/index.ts` are never linted. Use the quoted form above.
- Without `SOROSWAP_API_KEY` every integration test returns early and passes, so a green run proves
  nothing. No test submits a transaction.
- There is no CI. What you run locally is the only check before a release.

## Contracts with other repos

- The Soroswap API imports this package: its DTOs implement these request and response types, and it
  validates `protocols` against its pinned `SupportedProtocols`. Renaming or removing a type or an
  enum value breaks the API as well as npm users.
- A new venue or request field goes in this order: publish the SDK, bump it in the API and deploy,
  then use it in clients. Until the API is bumped it rejects a new `SupportedProtocols` value.
- A release is `main` merged into `production`, tagged `vX.Y.Z` and published to npm by hand.
- `skills/soroswap-sdk/SKILL.md` is a public agent skill installed straight from this repo. Update it
  when a method signature or response changes. The docs site also has a TypeScript page that mirrors
  this API (`using-soroswap-with-typescript.mdx` in `soroswap/docs`).

## Traps

- Response fields typed `bigint` are not bigints at runtime. Requests serialize bigint to strings, but
  nothing revives responses, so they are whatever the JSON held. Wrap them in `BigInt()` before math.
- HTTP errors reject with the raw API response body, not an `Error`. Only network and timeout failures
  are real `Error`s.
- `README.md`, `llms.txt`, `examples/` and `tests/integration/README.md` are partly out of date (package
  name, `send()` arguments, amount types, type names, env vars). Take signatures from `src/`.

## Module docs

`docs/modules/README.md` routes each source path to one doc. Read only the doc of the module you change.
They hold what the code can't tell you: quirks, invariants, contracts with other modules. When your
change alters one of those, rewrite that line in the same change. No file maps, changelogs or dates,
150 lines max per doc, and never business or private information (partner terms, prices, people, deals).
