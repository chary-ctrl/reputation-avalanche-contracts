# Reputation token economy — Avalanche C-Chain (Hardhat)

Open-source Hardhat project for **ERC-1155-style reputation tokens**, **staking**, and **persona** contracts used in the Centomila / TimeRepublik stack, targeting **Avalanche Fuji (43113)** and **Avalanche C-Chain (43114)**.

## What is inside

| Area | Path |
|------|------|
| Production-oriented Solidity | `contracts/CentomilaContractV2.sol`, `StakingContractV2.sol`, `PersonaContractV2.sol` |
| Registry / feedback experiments | `contracts/test/*.sol` |
| Hardhat tests | `test/` |
| Deploy & verify scripts | `scripts/` |
| Fuji / local deployment notes | `DEPLOY_FUJI.md`, `QUICK_START_FUJI.md`, `README_DEPLOYMENTS.md` |
| Architecture diagrams (PlantUML) | `DIAGRAMS.puml` |

`deployments.json` records **public** deployment addresses per network (no keys).

## Quick start

```bash
cp .env.example .env
# Edit .env — set MAIN_PRIVATE_KEY only if you deploy to testnet/mainnet

npm ci
npm run compile
npm test
```

### Test status

After adding `contracts/test/MockERC20.sol` for the ReputationRegistry suite, **`npm run compile` is clean** and **most Hardhat tests pass** (100+). A small number of tests are **sensitive to block timestamps / reward math rounding** and may fail on faster CI runners; treat stabilizing those as follow-up work before you require a fully green `npm test` in CI.

### Networks (see `hardhat.config.js`)

- **hardhat** / **localhost** — local tests and `hardhat node`
- **fuji** — Avalanche testnet (chainId `43113`)
- **avalanche** — Avalanche C-Chain mainnet (`43114`)

## Deploy (Fuji example)

```bash
npx hardhat run scripts/deploy-token-economy.js --network fuji
```

Details: `DEPLOY_FUJI.md`, `ENV_SETUP.md`.

## Security

- Do **not** commit `.env` or private keys.
- Run `npm run lint` (Solhint) and your own Slither / audit pipeline before mainnet.
- See `CONTRIBUTING.md` for PR expectations.

## License

MIT — see `LICENSE`. Solidity uses **OpenZeppelin** (`@openzeppelin/contracts`); follow their license terms.

## Grant submission

For Avalanche ecosystem grants, see **`AVALANCHE_GRANT_SUBMISSION.md`** (scope, milestones, public artifacts checklist).
