#!/bin/bash

# Slither Security Analysis Script
# Run comprehensive security analysis on all contracts

echo "🔍 Running Slither Security Analysis..."
echo "========================================"

# Check if Slither is installed
if ! command -v slither &> /dev/null; then
    echo "❌ Slither not found. Installing..."
    pip3 install slither-analyzer
fi

# Analyze CentomilaContractV2
echo ""
echo "📄 Analyzing CentomilaContractV2.sol..."
slither contracts/contracts/CentomilaContractV2.sol \
    --solc-remaps "@openzeppelin/=node_modules/@openzeppelin/" \
    --exclude-dependencies \
    --filter-paths "node_modules,test,scripts" \
    --json slither-centomila.json \
    --print human

# Analyze StakingContractV2
echo ""
echo "📄 Analyzing StakingContractV2.sol..."
slither contracts/contracts/StakingContractV2.sol \
    --solc-remaps "@openzeppelin/=node_modules/@openzeppelin/" \
    --exclude-dependencies \
    --filter-paths "node_modules,test,scripts" \
    --json slither-staking.json \
    --print human

# Analyze PersonaContractV2
echo ""
echo "📄 Analyzing PersonaContractV2.sol..."
slither contracts/contracts/PersonaContractV2.sol \
    --solc-remaps "@openzeppelin/=node_modules/@openzeppelin/" \
    --exclude-dependencies \
    --filter-paths "node_modules,test,scripts" \
    --json slither-persona.json \
    --print human

# Generate summary
echo ""
echo "✅ Analysis complete!"
echo "📊 Reports saved:"
echo "   - slither-centomila.json"
echo "   - slither-staking.json"
echo "   - slither-persona.json"

