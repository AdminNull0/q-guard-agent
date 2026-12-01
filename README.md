# Q-Guard Agent — Post-Quantum Scoped AI Treasury & Q-Day Kill-Switch

> Built for **Build Before Q-Day: The QoreChain Developer Fest** (`qorechain-diana` Testnet / EVM Chain ID `9800`).

**Live App:** [https://q-guard-agent.expo.app](https://q-guard-agent.expo.app)

**Q-Guard Agent** is a post-quantum scoped AI treasury guardian that enforces fail-closed `SpendingRule` policies and hybrid `secp256k1 + ML-DSA-87` (`SHAKE-256`) cryptographic attestation for autonomous agent intents, complete with a live **Q-Day Drill** simulator.

## Verified On-Chain Testnet Proof (`qorechain-diana`)
- **Agent Testnet Address (Cosmos):** `qor15vu66t7uucqac92tphyedzwdm0gjs22js9txmc`
- **Agent Testnet Address (EVM 9800):** `0xA339aD2FdcE601dC154B0dc99689cdDBd1282952`
- **Hybrid `dilithium5` (`ML-DSA-87`) Key Registration (`MsgRegisterPQCKeyV2`, Block `#11074212`):** [`42EC3071C039D3975A596DBBA5A74CD29981A1D6EDAB3BCC89AA2B2E8C9B8DD8`](https://dashboard.qorechain.io/explorer/tx/42EC3071C039D3975A596DBBA5A74CD29981A1D6EDAB3BCC89AA2B2E8C9B8DD8)
- **Hybrid `ML-DSA-87` Signed Attestation Tx (`pqc_hybrid_verify: verified`, Block `#11074215`):** [`C251F55B28C5C406C8972682E7FE337AC444A3E1040A0A83DE8D0D211FA06C1E`](https://dashboard.qorechain.io/explorer/tx/C251F55B28C5C406C8972682E7FE337AC444A3E1040A0A83DE8D0D211FA06C1E)

## Key Capabilities
1. **Live `qorechain-diana` Testnet Telemetry:** Queries real EVM (`9800`) block numbers, Cosmos REST heights, and live address balances (`qor1...` / `0x...`).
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
