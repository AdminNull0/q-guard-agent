# Q-Guard Agent — Post-Quantum Scoped AI Treasury & Q-Day Kill-Switch

> Built for **Build Before Q-Day: The QoreChain Developer Fest** (`qorechain-diana` Testnet / EVM Chain ID `9800`).

**Q-Guard Agent** is a post-quantum scoped AI treasury guardian that enforces fail-closed `SpendingRule` policies and hybrid `secp256k1 + ML-DSA-87` (`SHAKE-256`) cryptographic attestation for autonomous agent intents, complete with a live **Q-Day Drill** simulator.

## Key Capabilities
1. **Live `qorechain-diana` Testnet Telemetry:** Queries real EVM (`9800`) block numbers, Cosmos REST heights, and live address balances (`qore1...` / `0x...`).
2. **Fail-Closed `SpendingRule` Engine:** Enforces `enabled` state, `maxPerTxQor`, `dailyLimitQor`, `allowedDenoms`, and `requirePqcHybrid` before any agent intent can be approved.
3. **Hybrid PQC Attestation (`ML-DSA-87` + `secp256k1`):** Derives hybrid keys via `@qorechain/qoresign`, hashes intents with `shake256` (`@qorechain/pqc`), and verifies both signature layers.
4. **Live Q-Day Drill:** Simulates a compromised `secp256k1` classical key attempting an unauthorized transaction and proves it is **blocked** by `ML-DSA-87` verification failure.

## Quickstart
```bash
cd app
npm install
npm run dev
```
Open `http://localhost:3000`.

## Open-Source & QoreChain Credits
- `@qorechain/sdk`, `@qorechain/pqc`, `@qorechain/qoresign`, `@qorechain/evm`
- `viem`, `next`, `react`, `tailwindcss`, `lucide-react`

## License
[MIT](./LICENSE)
