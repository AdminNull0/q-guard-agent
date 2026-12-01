# Execution & Agent Handoff Plan — QoreChain Developer Fest ("Build Before Q-Day")

> **Purpose:** Self-contained blueprint so **any agent** resuming this repository can immediately understand the hackathon rules, QoreChain technical stack, target track, architecture, verification gates, and submission deliverables without re-researching from scratch.

---

## 1. Hackathon Snapshot & Hard Deadlines
- **Event:** Build Before Q-Day: The QoreChain Developer Fest ([build.qorechain.io](https://build.qorechain.io/))
- **Submission Deadline:** **`2026-12-02 23:59 UTC`** (`17:59` CST / Mexico City)
- **Automated/Manual Checks:** `2026-12-03` to `2026-12-05`
- **Judging & People's Choice:** `2026-12-06` to `2026-12-15`
- **Winners Announced:** `2026-12-16` (live demo show) | **Payouts:** `2026-12-17` to `2026-12-22` (stablecoin)
- **Total Pool:** `$20,000` across 61 prizes (6 category bounties + 6 special awards).
- **Multiple Projects Rule:** `build.qorechain.io/rules` explicitly allows submitting **more than one project** (`"You may build more than one project"`).

### Mandatory Submission Checks (Zero-Tolerance)
Every submitted project **must** have:
1. **Public GitHub repository** (this standalone repo under `submissions/qorechain-devfest/`, pushed to `AdminNull0/<repo-name>`).
2. **`LICENSE` file** in repo root: **MIT** or **Apache-2.0** (MIT `LICENSE` is already created).
3. **`README.md`** crediting all open-source libraries, QoreChain kits, and templates used.
4. **Featured Image** (clean `1200x630` / `16:9` PNG/SVG banner for the project card).
5. **Demo Video** of **up to 3 minutes** (recorded from the live running app/E2E flow).
6. **QoreChain Testnet Address(es)** (`qorechain-diana`) used/deployed by the project.
7. **User Registration Completed:** GitHub account + X account + QoreX testnet address connected on `build.qorechain.io`.

---

## 2. Verified QoreChain Technical Specs (`qorechain-diana` Testnet)

### Network Endpoints
- **Chain ID (Cosmos):** `qorechain-diana` (Mainnet is `qorechain-vladi`)
- **EVM Chain ID (Testnet):** `9800` (Mainnet is `9801`)
- **Native Token:** `QOR` / `uqor`
- **Cosmos REST / LCD (`1317`):** `https://api-testnet.qore.host`
- **Tendermint RPC (`26657`):** `https://rpc-testnet.qore.host`
- **EVM JSON-RPC (`8545`):** `https://evm-testnet.qore.host`
- **Docs:** `https://docs.qorechain.io/` | **GitHub Org:** `https://github.com/qorechain`

### Official Kits & Versions (from `build.qorechain.io/kits`)
- **Scaffold CLI:** `npx create-qorechain-dapp my-dapp` (`0.14.0`)
- **TypeScript SDK:** `npm install @qorechain/sdk` (`0.14.0`), `@qorechain/react` (`0.14.0`), `@qorechain/evm viem` (`0.14.0`), `@qorechain/svm @solana/web3.js` (`0.14.0`)
- **Post-Quantum Crypto:** `npm install @qorechain/pqc` (`0.2.3`) — `ML-DSA-87` (Dilithium-5), `ML-KEM-1024`, `SHAKE-256`, hybrid sign-bytes helpers
- **QoreSign:** `npm install @qorechain/qoresign` (`0.2.0`) — Hybrid `secp256k1 + ML-DSA-87` key derivation, signing, verification, Sign In With QoreChain
- **Python SDKs:** `pip install qorechain-sdk` (`0.15.0`), `pip install qorechain-pqc` (`0.2.3`), `pip install qorechain-qoresign` (`0.2.0`)
- **DX Helpers:** `ensurePqcRegistered`, `migrateToHybrid`
- **Authenticator Lanes & Spending Rules (`@qorechain/sdk` v0.7.0+):**
  - Allows delegated execution (`MsgExecuteEVM` / `MsgExecuteCosmos`) under fail-closed `SpendingRule` (`Enabled` enforces allowed denoms, per-tx max, daily limit; note: `Disabled` or missing rule = unbounded, so rules must be explicitly initialized and enabled!).

---

## 3. Target Track Strategy & Product Direction

### Recommended Primary Target: **Post-Quantum AI Agents** (up to `$1,500`) OR **Post-Quantum dApp** (up to `$1,500`)
Why this is the highest-EV solo choice in ~42 hours:
- **Solo eligible:** `Post-Quantum AI Agents` allows teams of `1 to 4`; `Post-Quantum dApp` allows `1 to 3`.
- **Stacks Special Awards automatically:**
  - `Best AI-Native Build` (up to `$500`)
  - `Q-Day Survivor` (up to `$200` — tests survival/lockdown when a classical `secp256k1` key is compromised!)
  - `People's Choice` (up to `$500`)
  - `Regional Award — Americas` (`$200`, fallback if no other prize won)
- **Optional Second Quick Entry (`Quantum Pass`, 10×$150 + 20×$50 raffle):** Since rules explicitly allow multiple projects, if time remains after the primary build, ship a minimal `create-qorechain-dapp` + QoreX hybrid-signed tx tool in <2 hours for an extra shot at the 30 `Quantum Pass` prizes.

### Proposed Product Concept: **"Q-Guard Agent" (Post-Quantum Scoped AI Treasury & Q-Day Kill-Switch)**
A real, working web dApp + AI agent runtime on QoreChain Testnet (`qorechain-diana`) that solves a concrete Q-Day problem:
1. **Scoped Authenticator Lane + Fail-Closed `SpendingRule`:**
   - Connects user's QoreX wallet (`secp256k1 + ML-DSA-87` hybrid PQC account).
   - Lets the user authorize an AI Agent lane with **strictly enabled `SpendingRule`** (per-tx cap, daily cap, denom allowlist — never unbounded/disabled).
2. **AI Agent Decision + Verifiable PQC Attestation:**
   - An AI agent (e.g., Gemini via `GEMINI_API_KEY` from parent vault or user-provided key) evaluates treasury/DCA/rebalance intents, generates a structured rationale + `SHAKE-256` payload hash, and signs/executes within the scoped EVM/Cosmos window.
3. **Live "Q-Day Drill" Simulator (Targets the `$200` Q-Day Survivor Award):**
   - One-click **Simulate Classical Key Compromise**: demonstrates a simulated `secp256k1` leak attempting an unauthorized drain, which is **rejected** because sensitive actions require two-stage PQC (`ML-DSA-87`) verification / `pqcVerify` / spending-rule lockdown.
4. **Live On-Chain Testnet Proof:**
   - Real testnet tx hashes, real `qorechain-diana` / EVM `9800` state reads, real hybrid signature verification (`@qorechain/pqc` + `@qorechain/sdk`).

*(Note: Never mock on-chain transactions, balances, or PQC verification. Every displayed tx hash, signature, and state check must come from real `qorechain-diana` testnet execution or explicit real SDK calls.)*

---

## 4. Phased Execution Plan (For Any Agent Taking Over)

### Phase 1 — Environment & Wallet Bootstrap (First 1–2 hours)
1. Confirm user has registered on `build.qorechain.io` (GitHub + X + QoreX wallet connected) and funded a `qorechain-diana` testnet address via QoreX faucet.
2. Scaffold the app inside `app/` using `npx create-qorechain-dapp` (or Vite + React + TypeScript + `@qorechain/sdk` + `@qorechain/pqc` + `@qorechain/qoresign` + `@qorechain/react`).
3. Verify live connectivity to `https://rpc-testnet.qore.host`, `https://api-testnet.qore.host`, and `https://evm-testnet.qore.host` (Chain ID `9800`).
4. Inspect `@qorechain/sdk` and `@qorechain/pqc` exported APIs in `node_modules/@qorechain/*` before coding so zero method names are guessed.

### Phase 2 — Core Smart Contract / PQC & Spending Rule Engine
1. Implement the scoped EVM / Authenticator Lane flow (`ensurePqcRegistered`, `migrateToHybrid`, `SpendingRule` initialization with `Enabled: true`, `pqcVerify` / two-stage QCA for sensitive actions).
2. Implement the AI Agent execution endpoint/service that proposes and executes bounded actions on `qorechain-diana` testnet and logs real tx hashes.
3. Implement the **Q-Day Drill** flow (classical key compromise simulation blocked by PQC enforcement).

### Phase 3 — Enterprise-Grade UI & Verification
1. Build a crisp, dark-industrial / Swiss-restraint UI (no vibecoding, `tabular-nums`, proper contrast, logical CSS properties, `:focus-visible`, zero `MOCK`/`DEMO` labels).
2. Run unit/integration tests, TypeScript check (`tsc --noEmit`), production build, and `ui_audit.py` + `quick_audit.py`.
3. Run Playwright E2E against the live built app and verify `0` console/page errors.

### Phase 4 — Packaging, Repo Push & Submission (Before `2026-12-02 23:59 UTC`)
1. Record a **<= 3 minute demo video** showing real QoreX connection, hybrid PQC tx, AI agent bounded execution, and Q-Day Drill block.
2. Generate a clean `1200x630` **featured image** (SVG -> PNG).
3. Update `README.md` with architecture, setup, live testnet addresses/tx hashes, and explicit credits for `@qorechain/sdk`, `@qorechain/pqc`, `@qorechain/qoresign`, etc.
4. Push this standalone Git repo (`submissions/qorechain-devfest/`) to a public GitHub repo (`AdminNull0/...`) and fill out `SUBMISSION_COPY.md` + `USER_TODO.md` for final submission on `build.qorechain.io`.

---

## 5. Parent Workspace Context (Read-Only Reference)
- Parent repo: `C:\Users\VAI\Github\hackathon-factory`
- Credentials DB (do NOT commit secrets to this repo): `C:\Users\VAI\Github\hackathon-factory\data\vault.db` (has `github` `AdminNull0`, `cloudflare`, `gemini`, etc.)
- UI / Security audit scripts:
  - `C:\Users\VAI\.gemini\config\skills\enterprise-ui-design-systems\scripts\ui_audit.py`
  - `C:\Users\VAI\.gemini\config\skills\enterprise-web-api-security\scripts\quick_audit.py`
