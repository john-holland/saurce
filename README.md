# saurce

Node/Express **Cave** HTTP host for **commerce** and **crypto / portfolio** routes consumed by [inventory](https://github.com/john-holland/inventory).

## Run locally

```bash
npm install
npm start
# listens on PORT (default 3457)
```

```bash
export REACT_APP_SOA_SAURCE_URL=http://127.0.0.1:3457
export REACT_APP_SAURCE_BRIDGE_ENABLED=true
```

## Contracts

Vendored under `contracts/` — re-sync from inventory: `scripts/sync-cave-contracts-to-siblings.sh`.

## Pact provider verification

```bash
npm run verify:pact
```

## Routes (structural path after `saurce:`)

| Route | Purpose |
|-------|---------|
| `wallet/balance` | Pact surface (alias) |
| `commerce/wallet/balance` | Wallet balance for inventory `saurceBridge` |
| `crypto/portfolio/snapshot` | Portfolio snapshot |
