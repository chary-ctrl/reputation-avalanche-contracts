# Environment Setup Guide

## 📋 Required Environment Variables

All scripts now use accounts from `.env` file. Set up your `.env` file with the following variables:

### Required Accounts

```bash
# Main deployer account (MUST have testnet AVAX for Fuji deployment)
MAIN_PRIVATE_KEY=your_main_private_key_here
MAIN_PUBLIC_KEY=your_main_public_address_here

# Test accounts (for testing scenarios)
ALICE_PRIVATE_KEY=your_alice_private_key_here
ALICE_PUBLIC_KEY=your_alice_public_address_here

BOB_PRIVATE_KEY=your_bob_private_key_here
BOB_PUBLIC_KEY=your_bob_public_address_here

CHARLIE_PRIVATE_KEY=your_charlie_private_key_here
CHARLIE_PUBLIC_KEY=your_charlie_public_address_here

# Rewards distributor account
DIST_PRIVATE_KEY=your_distributor_private_key_here
DIST_PUBLIC_KEY=your_distributor_public_address_here
```

### Optional Configuration

```bash
# Network RPC URLs (optional, defaults provided)
FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
AVALANCHE_RPC_URL=https://api.avax.network/ext/bc/C/rpc

# Metadata URI (optional)
METADATA_URI=https://api.centomila.com/metadata/
```

## 🔐 Account Roles

- **MAIN_PRIVATE_KEY**: Deployer account (must have AVAX for gas)
- **ALICE_PRIVATE_KEY**: Test user account
- **BOB_PRIVATE_KEY**: Test user account
- **CHARLIE_PRIVATE_KEY**: Test user account
- **DIST_PRIVATE_KEY**: Rewards distributor account

## ✅ Setup Steps

1. **Create `.env` file** in the contracts directory:
   ```bash
   cp .env.example .env
   ```

2. **Fill in your private keys and addresses**:
   - Get private keys from your wallet
   - Get public addresses (they should match the private keys)

3. **Verify MAIN account has testnet AVAX**:
   - Visit: https://faucet.avax.network/
   - Request AVAX to MAIN_PUBLIC_KEY address

4. **Test the setup**:
   ```bash
   # Test account loading
   node -e "require('./scripts/get-accounts.js').getAccounts().then(console.log)"
   ```

## 🚀 Usage

Once `.env` is set up, all scripts will automatically use these accounts:

```bash
# Deploy (uses MAIN_PRIVATE_KEY)
npx hardhat run scripts/deploy-token-economy.js --network fuji

# Test scenarios (uses all accounts from .env)
npx hardhat run scripts/test-scenarios.js --network fuji
```

## ⚠️ Security Notes

- **NEVER commit `.env` file to git**
- Keep private keys secure
- Use different accounts for testnet and mainnet
- MAIN_PRIVATE_KEY should only be used for deployment

## 🔍 Verification

The scripts will verify that:
- Private keys match public addresses
- All required accounts are present
- MAIN account has sufficient balance

If there's a mismatch, you'll see a warning:
```
⚠️  MAIN_PUBLIC_KEY mismatch: 0x... vs 0x...
```

## 📝 Example .env File

```bash
MAIN_PRIVATE_KEY=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
MAIN_PUBLIC_KEY=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb

ALICE_PRIVATE_KEY=0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
ALICE_PUBLIC_KEY=0x8ba1f109551bD432803012645Hac136c22C172e8

BOB_PRIVATE_KEY=0x...
BOB_PUBLIC_KEY=0x...

CHARLIE_PRIVATE_KEY=0x...
CHARLIE_PUBLIC_KEY=0x...

DIST_PRIVATE_KEY=0x...
DIST_PUBLIC_KEY=0x...
```

## 🐛 Troubleshooting

### Error: "MAIN_PRIVATE_KEY not found in .env"
- Make sure `.env` file exists in contracts directory
- Check that MAIN_PRIVATE_KEY is set

### Error: "Missing required accounts"
- Ensure all private keys are set in `.env`
- Check for typos in variable names

### Warning: "Address mismatch"
- Verify private key matches public address
- Regenerate wallet if needed

### Error: "Insufficient balance"
- Get testnet AVAX from faucet
- Send to MAIN_PUBLIC_KEY address

