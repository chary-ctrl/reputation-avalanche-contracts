# Testing Deployed Avalanche Contracts

Two ways to test the Fuji-deployed token economy: **Hardhat scripts** and **backend Swagger (token APIs)**.

---

## 1. Test via Hardhat (contracts repo)

From `~/repv3/contracts`:

```bash
cd ~/repv3/contracts

# View Fuji addresses
node scripts/get-addresses.js fuji

# Run full demo (mint, stake, profile)
npx hardhat run scripts/demo-fuji.js --network fuji

# Run test scenarios
npx hardhat run scripts/test-scenarios.js --network fuji

# Test deployed contracts (read + write)
npx hardhat run scripts/test-deployed-contracts.js fuji
```

Ensure `.env` has `MAIN_PRIVATE_KEY` (and optional `ALICE_PRIVATE_KEY`, `BOB_PRIVATE_KEY`) and that the deployer has testnet AVAX from the [Fuji faucet](https://faucet.avax.network/).

---

## 2. Test via Backend Swagger (token APIs)

The backend exposes **read-only** token and staking APIs that call the Fuji contracts. No private keys needed.

### 2.1 Point backend at Fuji and deployments

The backend loads Fuji addresses from **`contracts/deployments.json`** by default (path relative to repo). Ensure Fuji is deployed and `deployments.json` contains a `networks.fuji` entry.

Optional env (in `backend/.env` or when running uvicorn):

- `CONTRACTS_DEPLOYMENTS_PATH` – absolute path to `deployments.json` (if default path fails, e.g. in Docker).
- `FUJI_RPC_URL` – default `https://api.avax-test.network/ext/bc/C/rpc`.

### 2.2 Start backend and open Swagger

```bash
cd ~/repv3/backend
source venv/bin/activate
export DATABASE_URL="postgresql://reputation:reputation_pass@localhost:5432/reputation_db"   # if needed
uvicorn main:app --reload --port 8004
```

Open: **http://localhost:8004/docs**

### 2.3 Steps to test using Swagger

1. In Swagger UI, scroll to the **token-contracts** section.
2. For each endpoint below: click the row → **Try it out** → fill parameters if needed → **Execute** → check the response (200 and expected fields).
3. **Suggested order:**
   - **GET /token/contracts/connected** – expect `"connected": true`.
   - **GET /token/contracts/addresses** – expect `contracts.token`, `contracts.staking`, `contracts.persona`.
   - **GET /token/info** – expect `tokenId`, `decimals`, `totalSupplyFormatted`.
   - **GET /token/balance/{address}** – use address `0x401A5F46e2b064Bc6605ED621f4b5299681cD2d8` (Fuji Alice); expect `balanceFormatted`.
   - **GET /token/staking/info** – expect `totalStakedFormatted`, `apyPercent`.
   - **GET /token/staking/balance/{address}** – same address; expect `stakedAmountWei`, `earnedRewardsFormatted`.

### 2.4 Token-related endpoints (reference)

Under **token-contracts**:

| Method | Path | Description |
|--------|------|-------------|
| GET | `/token/contracts/addresses` | Fuji contract addresses (token, staking, persona) |
| GET | `/token/contracts/connected` | Check Fuji RPC connection |
| GET | `/token/info` | CENT token info (tokenId, decimals, totalSupply) |
| GET | `/token/balance/{address}` | CENT balance for address (0x...) |
| GET | `/token/staking/info` | Total staked, APY |
| GET | `/token/staking/balance/{address}` | Stake and earned rewards for address |

Example from CLI:

```bash
curl http://localhost:8004/token/contracts/addresses
curl http://localhost:8004/token/info
curl http://localhost:8004/token/balance/0x401A5F46e2b064Bc6605ED621f4b5299681cD2d8
```

---

## 3. If token APIs return 502 / "not configured"

- Confirm **Fuji** is deployed and **`contracts/deployments.json`** has `networks.fuji.contracts` with `CentomilaContractV2`, `StakingContractV2`, `PersonaContractV2`.
- If the backend runs in Docker or from another cwd, set **`CONTRACTS_DEPLOYMENTS_PATH`** to the absolute path to `repv3/contracts/deployments.json`.
- Check **`/token/contracts/connected`**: `connected: true` means Fuji RPC is reachable.

---

## 4. Verify on Snowtrace

- Token: `https://testnet.snowtrace.io/address/<CentomilaContractV2 address>`
- Staking: `https://testnet.snowtrace.io/address/<StakingContractV2 address>`
- Persona: `https://testnet.snowtrace.io/address/<PersonaContractV2 address>`

Addresses: run `node scripts/get-addresses.js fuji` or call `GET /token/contracts/addresses`.
