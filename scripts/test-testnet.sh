#!/bin/bash

# Script to run tests on testnet (Fuji)
# Usage: ./scripts/test-testnet.sh
# Requires: PRIVATE_KEY and FUJI_RPC_URL in .env

set -e

echo "🌐 Testing on Avalanche Fuji Testnet"
echo "===================================="

# Check for required environment variables
if [ -z "$PRIVATE_KEY" ]; then
    echo "❌ Error: PRIVATE_KEY not set in environment"
    echo "Please set PRIVATE_KEY in .env file"
    exit 1
fi

if [ -z "$FUJI_RPC_URL" ]; then
    echo "⚠️  Warning: FUJI_RPC_URL not set, using default"
    export FUJI_RPC_URL="https://api.avax-test.network/ext/bc/C/rpc"
fi

# Load .env if it exists
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

echo "Using RPC: $FUJI_RPC_URL"
echo ""

# Compile contracts
echo "📦 Compiling contracts..."
npx hardhat compile

# Run tests
echo ""
echo "🧪 Running tests on Fuji testnet..."
echo "⚠️  Note: This will use real testnet AVAX for gas"
echo ""

read -p "Continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Cancelled"
    exit 1
fi

# Run tests with longer timeout for testnet
npx hardhat test test/local-node.test.js --network fuji --timeout 120000

echo ""
echo "✅ Tests completed on Fuji testnet!"

