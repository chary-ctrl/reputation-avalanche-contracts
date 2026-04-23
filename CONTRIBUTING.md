# Contributing

## Workflow

1. Fork the repository and create a feature branch.
2. Run `npm ci`, `npm run compile`, and `npm test` before opening a PR.
3. Keep Solidity changes focused; prefer small PRs.

## Style

- Follow existing naming and OpenZeppelin usage patterns.
- Run `npm run lint` when Solhint is configured.

## Security

Never open a PR that includes `.env`, private keys, or API keys with spend permissions.
