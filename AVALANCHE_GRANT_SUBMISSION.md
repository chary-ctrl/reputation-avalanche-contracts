# Avalanche grant submission — checklist

Use this when packaging the repo for an Avalanche (or similar) grant application.

## One-line summary

**Open-source Hardhat Solidity** for a **reputation / skill token economy** on **Avalanche C-Chain**: ERC-1155-style CENT token, staking rewards, and persona bindings—with **Fuji testnet** scripts and **documented deployments**.

## Public artifacts (link in the application)

| Artifact | Location |
|----------|----------|
| Source code | This repository (`contracts/`, `test/`, `scripts/`) |
| Tests | `npm test` — Hardhat + Mocha in `test/` |
| Deployments | `deployments.json` (Fuji / localhost addresses) |
| Runbooks | `DEPLOY_FUJI.md`, `QUICK_START_FUJI.md`, `README_DEPLOYMENTS.md` |
| Architecture | `DIAGRAMS.puml` (render to PNG/SVG for the proposal PDF) |
| Optional formal specs | `certora/` (if you run Certora, attach reports) |

## Technical claims you can make (verify before submitting)

1. **Network**: Configured for **Fuji (43113)** and **Avalanche C-Chain (43114)** in `hardhat.config.js`.
2. **Stack**: Hardhat 2.x, OpenZeppelin Contracts 5, `@nomicfoundation/hardhat-toolbox`.
3. **Transparency**: No private keys in git; `.env.example` only; `deployments.json` is address metadata.

## Suggested milestones (adapt to your grant template)

1. **M1** — Public repo + `README` + passing `npm test` in CI (GitHub Actions).
2. **M2** — Fuji deployment refresh + Snowtrace verification links in `deployments.json` / README table.
3. **M3** — External review (Slither report + summary of findings fixed or accepted).
4. **M4** — Integration doc for dApps (ABI export + minimal `ethers`/`viem` example).

## CI snippet (optional)

```yaml
# .github/workflows/test.yml — add if not present
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"
      - run: npm ci
      - run: npm run compile
      - run: npm test
```

## Before you publish

- [ ] Replace `LICENSE` copyright line if another entity owns the IP.
- [ ] Confirm `deployments.json` contains only addresses you are comfortable making public.
- [ ] Remove any internal URLs from docs (replace with public docs or GitHub Pages).
- [ ] Revoke any keys that ever appeared in a committed file (rotate keys).
