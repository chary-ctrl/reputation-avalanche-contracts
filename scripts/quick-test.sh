#!/bin/bash

# Quick test script - Start node and run tests
# Usage: ./scripts/quick-test.sh

echo "🚀 Quick Test - Local Hardhat Node"
echo "==================================="
echo ""

# Check if node is already running
if curl -s http://127.0.0.1:8545 > /dev/null 2>&1; then
    echo "✅ Hardhat node is already running"
    echo ""
    echo "Running tests..."
    npx hardhat test test/local-node.test.js --network localhost
else
    echo "⚠️  Hardhat node is not running"
    echo ""
    echo "Please start the node in a separate terminal:"
    echo "  npx hardhat node"
    echo ""
    echo "Then run this script again, or run:"
    echo "  npm run test:local"
    exit 1
fi

