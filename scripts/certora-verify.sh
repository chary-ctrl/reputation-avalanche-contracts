#!/bin/bash

# Certora Formal Verification Script
# Note: Requires Certora Prover access

echo "🔐 Running Certora Formal Verification..."
echo "=========================================="

# Check if certoraRun is available
if ! command -v certoraRun &> /dev/null; then
    echo "❌ Certora Prover not found."
    echo "   Please install Certora Prover or use Certora cloud service."
    echo "   Visit: https://www.certora.com/"
    exit 1
fi

# Verify CentomilaContractV2
echo ""
echo "📄 Verifying CentomilaContractV2.sol..."
certoraRun contracts/contracts/CentomilaContractV2.sol \
    --verify CentomilaContractV2:certora/verification.spec \
    --solc solc \
    --optimization_benchmark \
    --rule_sanity \
    --msg "CentomilaContractV2 Verification"

# Verify StakingContractV2
echo ""
echo "📄 Verifying StakingContractV2.sol..."
certoraRun contracts/contracts/StakingContractV2.sol \
    contracts/contracts/CentomilaContract.sol \
    --verify StakingContractV2:certora/verification.spec \
    --solc solc \
    --optimization_benchmark \
    --rule_sanity \
    --msg "StakingContractV2 Verification"

# Verify PersonaContractV2
echo ""
echo "📄 Verifying PersonaContractV2.sol..."
certoraRun contracts/contracts/PersonaContractV2.sol \
    contracts/contracts/CentomilaContract.sol \
    --verify PersonaContractV2:certora/verification.spec \
    --solc solc \
    --optimization_benchmark \
    --rule_sanity \
    --msg "PersonaContractV2 Verification"

echo ""
echo "✅ Verification complete!"

