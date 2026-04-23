# Formal Verification Setup

## Tools

### 1. Slither (Static Analysis)
- **Status**: ✅ Configured
- **Usage**: `npm run slither`
- **Output**: JSON reports + console output

### 2. Certora Prover (Formal Verification)
- **Status**: ⚠️ Requires Certora access
- **Usage**: `npm run certora`
- **Spec File**: `certora/verification.spec`

## Slither Analysis

### Installation
```bash
pip3 install slither-analyzer
```

### Running Analysis
```bash
npm run slither
# or
bash scripts/slither-analysis.sh
```

### Expected Output
- Security vulnerabilities
- Code quality issues
- Gas optimization suggestions
- Best practice violations

## Certora Verification

### Setup
1. Sign up at https://www.certora.com/
2. Install Certora Prover CLI
3. Configure API keys

### Running Verification
```bash
npm run certora
# or
bash scripts/certora-verify.sh
```

### Verification Rules

#### CentomilaContractV2
- ✅ Total supply invariant
- ✅ Max supply invariant
- ✅ Balance invariant
- ✅ Burn invariant
- ✅ Access control rules

#### StakingContractV2
- ✅ Staking invariant
- ✅ Reward pool invariant
- ✅ Lock period invariant
- ✅ Cooldown invariant
- ✅ Reward calculation invariant

#### PersonaContractV2
- ✅ Relationship invariant
- ✅ Profile invariant
- ✅ Follow invariant
- ✅ Access control rules

## Verification Results

### Slither
- Reports saved in `slither-*.json`
- Review all findings
- Fix high/medium severity issues
- Document low severity issues

### Certora
- Verification results in Certora dashboard
- Review all rule violations
- Fix counterexamples
- Achieve 100% rule coverage

## Best Practices

1. **Run before deployment**: Always run formal verification before mainnet
2. **Fix all high/medium issues**: Don't deploy with known vulnerabilities
3. **Document exceptions**: If a finding is accepted, document why
4. **Regular updates**: Re-run verification after code changes
5. **Team review**: Have team review all findings

## Integration with CI/CD

Add to CI pipeline:
```yaml
- name: Run Slither
  run: npm run slither

- name: Run Tests
  run: npm test

- name: Check Coverage
  run: npm run test:coverage
```

