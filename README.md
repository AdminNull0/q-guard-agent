# Q-Guard Agent — Post-Quantum Scoped AI Treasury & Q-Day Kill-Switch

[![Live Console](https://img.shields.io/badge/Live_Console-Expo_Hosting-10b981?style=flat-square)](https://q-guard-agent.expo.app)
[![QoreChain Diana](https://img.shields.io/badge/QoreChain-Diana_EVM_9800-0ea5e9?style=flat-square)](https://dashboard.qorechain.io)
[![PQC](https://img.shields.io/badge/PQC-ML--DSA--87_%2B_SHAKE--256-6366f1?style=flat-square)](#architecture)
[![CI](https://github.com/AdminNull0/q-guard-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/AdminNull0/q-guard-agent/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg?style=flat-square)](./LICENSE)

> Built for **Build Before Q-Day: The QoreChain Developer Fest** (`qorechain-diana` Testnet / EVM Chain ID `9800`).

- **Live Production Console:** [https://q-guard-agent.expo.app](https://q-guard-agent.expo.app)
- **Public Repository:** [https://github.com/AdminNull0/q-guard-agent](https://github.com/AdminNull0/q-guard-agent)
- **AI Engineering Disclosure:** [`AI_USAGE.md`](./AI_USAGE.md)

[![Q-Guard Agent Banner](./cover_image.png)](https://q-guard-agent.expo.app)

---

## Why Q-Guard Agent?

Autonomous AI treasury agents today rely on classical `secp256k1` keys without deterministic spend boundaries. Once a quantum adversary breaks ECDSA (`Q-Day`), any legacy agent wallet can be drained regardless of off-chain prompt guardrails.

**Q-Guard Agent** pairs a **fail-closed `SpendingRule` policy engine** with **hybrid `secp256k1 + ML-DSA-87` (`Dilithium-5`) attestation** hashed via `SHAKE-256` on QoreChain Diana (`qorechain-diana`):

1. **Fail-Closed `SpendingRule` Engine:** Enforces `enabled` kill-switch state, `allowedDenoms`, positive non-`NaN` amounts, `maxPerTxQor` caps, and rolling `dailyLimitQor` budgets *before* signing or execution.
2. **Hybrid PQC Attestation (`ML-DSA-87` + `secp256k1`):** Derives dual keys via `@qorechain/qoresign`, computes `SHAKE-256` intent digests via `@qorechain/pqc`, and requires both classical and post-quantum signatures to verify.
3. **Interactive Q-Day Drill:** Simulates a compromised `secp256k1` signature while rejecting forged `ML-DSA-87` signatures—proving the treasury blocks unauthorized execution (`qDayBlocked: true`) even when classical ECDSA passes.
4. **Live `qorechain-diana` Telemetry:** Queries real EVM (`9800`) block numbers, Cosmos REST heights, and live `qor1...` / `0x...` address balances directly from testnet endpoints.

---

## Architecture

```mermaid
flowchart LR
    A[Autonomous Agent Intent] --> B[Fail-Closed SpendingRule Engine]
    B -->|Disabled / Cap / Denom Violation| X[Deny Execution]
    B -->|Within Scoped Bounds| C[SHAKE-256 Intent Digest]
    C --> D[Hybrid Signer: secp256k1 + ML-DSA-87]
    D --> E{Dual Verification Gate}
    E -->|Classical Valid + ML-DSA-87 Forged| F[Q-Day Kill-Switch Triggered]
    E -->|Both Valid & Policy Allowed| G[Approved Intent -> qorechain-diana]
    G --> H[Cosmos REST & EVM 9800 Telemetry]
```

---

## Verified On-Chain Testnet Proof (`qorechain-diana`)

| Proof Artifact | Verified On-Chain Value |
| :--- | :--- |
| **Agent Testnet Address (Cosmos)** | `qor15vu66t7uucqac92tphyedzwdm0gjs22js9txmc` |
| **Agent Testnet Address (EVM `9800`)** | `0xA339aD2FdcE601dC154B0dc99689cdDBd1282952` |
| **Hybrid `dilithium5` (`ML-DSA-87`) Registration (`Block #11074212`)** | [`42EC3071C039D3975A596DBBA5A74CD29981A1D6EDAB3BCC89AA2B2E8C9B8DD8`](https://dashboard.qorechain.io/explorer/tx/42EC3071C039D3975A596DBBA5A74CD29981A1D6EDAB3BCC89AA2B2E8C9B8DD8) |
| **Hybrid `ML-DSA-87` Attestation Tx (`Block #11074215`)** | [`C251F55B28C5C406C8972682E7FE337AC444A3E1040A0A83DE8D0D211FA06C1E`](https://dashboard.qorechain.io/explorer/tx/C251F55B28C5C406C8972682E7FE337AC444A3E1040A0A83DE8D0D211FA06C1E) |

---

## Repository Structure

```text
q-guard-agent/
├── .github/workflows/ci.yml   # Automated typecheck, unit tests & production build
├── AI_USAGE.md                # AI-assisted engineering & human oversight disclosure
├── LICENSE                    # MIT License
├── README.md
├── cover_image.png            # Project hero banner
└── app/
    ├── .env.example
    ├── next.config.ts
    ├── package.json
    ├── src/
    │   ├── app/               # Next.js 16 App Router UI & Tailwind CSS v4
    │   └── lib/qorechain.ts   # SpendingRule engine, PQC hybrid signer & live RPC/REST telemetry
    └── tests/
        └── qorechain.test.ts  # 9 unit tests covering SpendingRule, ML-DSA-87 & Q-Day Drill
```

---

## Reproducible Local Setup & Verification

Requires **Node.js 22+**.

```bash
cd app
npm ci

# 1. Type-check TypeScript (including tests)
npm run typecheck

# 2. Run unit tests (SpendingRule fail-closed checks + genuine ML-DSA-87 / SHAKE-256 + Q-Day Drill)
npm test

# 3. Build static production bundle
npm run build

# 4. Run local dev server at http://localhost:3000
npm run dev
```

---

## Open-Source & QoreChain Credits

- **QoreChain Post-Quantum & EVM Tooling:** [`@qorechain/sdk`](https://www.npmjs.com/package/@qorechain/sdk), [`@qorechain/pqc`](https://www.npmjs.com/package/@qorechain/pqc), [`@qorechain/qoresign`](https://www.npmjs.com/package/@qorechain/qoresign), [`@qorechain/evm`](https://www.npmjs.com/package/@qorechain/evm)
- **Application Stack:** `next`, `react`, `react-dom`, `viem`, `tailwindcss`, `@tailwindcss/postcss`, `lucide-react`, `typescript`

## License

Released under the [MIT License](./LICENSE).
