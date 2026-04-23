# Environment Accounts Setup

## ✅ All Scripts Updated

All deployment and test scripts now use accounts from `.env` file instead of Hardhat's default accounts.

## 📋 Updated Scripts

1. ✅ `deploy-token-economy.js` - Uses MAIN_PRIVATE_KEY
2. ✅ `test-scenarios.js` - Uses all accounts from .env
3. ✅ `test-deployed-contracts.js` - Uses accounts from .env
4. ✅ `verify-localhost.js` - Uses accounts from .env (with fallback)
5. ✅ `hardhat.config.js` - Uses MAIN_PRIVATE_KEY for Fuji/Avalanche networks

## 🔧 New Helper Script

- `scripts/get-accounts.js` - Loads and validates accounts from .env

## 📝 Required .env Variables

```bash
MAIN_PRIVATE_KEY=your_main_private_key
MAIN_PUBLIC_KEY=your_main_public_address

ALICE_PRIVATE_KEY=your_alice_private_key
ALICE_PUBLIC_KEY=your_alice_public_address

BOB_PRIVATE_KEY=your_bob_private_key
BOB_PUBLIC_KEY=your_bob_public_address

CHARLIE_PRIVATE_KEY=your_charlie_private_key
CHARLIE_PUBLIC_KEY=your_charlie_public_address

DIST_PRIVATE_KEY=your_distributor_private_key
DIST_PUBLIC_KEY=your_distributor_public_address
```

## 🚀 Usage

Once `.env` is configured:

```bash
# Deploy to Fuji (uses MAIN_PRIVATE_KEY)
npx hardhat run scripts/deploy-token-economy.js --network fuji

# Test scenarios (uses all accounts)
npx hardhat run scripts/test-scenarios.js --network fuji
```

## ✅ Verification

The scripts will:
- Load accounts from .env
- Verify private keys match public addresses
- Check that MAIN account has balance
- Display all loaded accounts

## 📖 Documentation

- `ENV_SETUP.md` - Detailed setup guide
- `DEPLOY_FUJI.md` - Updated with .env instructions

