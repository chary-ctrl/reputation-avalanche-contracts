#!/bin/bash

# Simple script to start local Hardhat node
# Usage: ./scripts/start-local-node.sh

echo "🚀 Starting Hardhat Local Node"
echo "================================"
echo ""
echo "Node will be available at: http://127.0.0.1:8545"
echo "Chain ID: 1337"
echo ""
echo "Press Ctrl+C to stop the node"
echo ""

npx hardhat node

