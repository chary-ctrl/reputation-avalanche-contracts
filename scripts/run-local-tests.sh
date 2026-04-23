#!/bin/bash

# Script to run tests against local Hardhat node
# Usage: ./scripts/run-local-tests.sh

set -e

echo "🚀 Starting Local Hardhat Node Tests"
echo "====================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if node is running
if ! curl -s http://127.0.0.1:8545 > /dev/null; then
    echo -e "${YELLOW}⚠️  Hardhat node not running. Starting node in background...${NC}"
    npx hardhat node > /dev/null 2>&1 &
    NODE_PID=$!
    echo "Node started with PID: $NODE_PID"
    sleep 5
    
    # Wait for node to be ready
    for i in {1..30}; do
        if curl -s http://127.0.0.1:8545 > /dev/null; then
            echo -e "${GREEN}✅ Node is ready!${NC}"
            break
        fi
        sleep 1
    done
else
    echo -e "${GREEN}✅ Hardhat node is already running${NC}"
    NODE_PID=""
fi

echo ""
echo -e "${BLUE}📦 Compiling contracts...${NC}"
npx hardhat compile

echo ""
echo -e "${BLUE}🧪 Running tests against local node...${NC}"
echo ""

# Run tests
npx hardhat test test/local-node.test.js --network localhost

# Run all V2 tests
echo ""
echo -e "${BLUE}🧪 Running all V2 contract tests...${NC}"
npx hardhat test test/*V2.test.js --network localhost

# Run original token economy tests
echo ""
echo -e "${BLUE}🧪 Running token economy sequence tests...${NC}"
npx hardhat test test/TokenEconomySequence.test.js --network localhost

echo ""
echo -e "${GREEN}✅ All tests completed!${NC}"

# Cleanup: kill node if we started it
if [ ! -z "$NODE_PID" ]; then
    echo ""
    echo -e "${YELLOW}Stopping Hardhat node (PID: $NODE_PID)...${NC}"
    kill $NODE_PID 2>/dev/null || true
fi

