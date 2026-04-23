#!/bin/bash

# Script to deploy contracts to local node and run tests
# Usage: ./scripts/deploy-and-test-local.sh

set -e

echo "🚀 Deploy and Test on Local Node"
echo "=================================="

# Start Hardhat node in background
echo "Starting Hardhat node..."
npx hardhat node > hardhat-node.log 2>&1 &
NODE_PID=$!

echo "Node started with PID: $NODE_PID"
echo "Waiting for node to be ready..."

# Wait for node to be ready
for i in {1..30}; do
    if curl -s http://127.0.0.1:8545 > /dev/null; then
        echo "✅ Node is ready!"
        break
    fi
    sleep 1
done

# Compile contracts
echo ""
echo "📦 Compiling contracts..."
npx hardhat compile

# Deploy contracts
echo ""
echo "📤 Deploying contracts to local node..."
npx hardhat run scripts/deploy-token-economy.js --network localhost

# Run tests
echo ""
echo "🧪 Running tests..."
npx hardhat test test/local-node.test.js --network localhost

echo ""
echo "✅ Deployment and tests completed!"
echo ""
echo "To interact with contracts, use:"
echo "  npx hardhat console --network localhost"
echo ""
echo "To stop the node, run:"
echo "  kill $NODE_PID"

