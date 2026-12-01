# AI Usage Disclosure — Q-Guard Agent

This project was built using AI-assisted engineering (**Antigravity / Gemini**) across architecture, cryptographic SDK integration, live testnet verification, deployment, and demo production. Every architectural choice, test, and on-chain transaction was executed and verified directly against the live `qorechain-diana` testnet.

## 1. Where AI Was Used
- **Track & Product Architecture:** Evaluated QoreChain's *Build Before Q-Day* rubric (`qorechain-diana`, `SpendingRule` fail-closed design, `ML-DSA-87` hybrid attestation, and Q-Day key-compromise drill) to design a defense-in-depth AI treasury guardian (`app/src/lib/qorechain.ts`).
- **UI & Frontend Engineering:** Scaffolded Next.js 16 + React 19 + Tailwind CSS v4 (`app/src/app/page.tsx`) with live `qorechain-diana` EVM (`9800`) + Cosmos REST telemetry, fail-closed `SpendingRule` controls, and the interactive Q-Day Drill simulator.
- **SDK Debugging & Real On-Chain Verification:**
  - Inspected `@qorechain/pqc`, `@qorechain/qoresign`, and `@qorechain/sdk` runtime signatures to fix `pqSign` / `pqVerify` / `classicalVerify` argument ordering and `qor1` Cosmos balance prefix matching.
  - Resolved `qorechain-diana` rejection of classical-only accounts (`codespace: pqc, code: 8`) by calling `ensurePqcRegistered` (`MsgRegisterPQCKeyV2`, `dilithium5` hybrid, tx `42EC3071C039D3975A596DBBA5A74CD29981A1D6EDAB3BCC89AA2B2E8C9B8DD8`, block `#11074212`) followed by a verified hybrid `ML-DSA-87` transaction carrying a `SHAKE-256` attestation memo (tx `C251F55B28C5C406C8972682E7FE337AC444A3E1040A0A83DE8D0D211FA06C1E`, block `#11074215`).
- **Deployment & Automated Demo Production:** Configured static export for Expo Hosting (`https://q-guard-agent.expo.app`), generated the `1200×675` cover banner (`cover_image.png`), and built `build_demo_video.mjs` (Playwright + `edge-tts` + `ffmpeg-static`) to produce a 2m28s narrated walkthrough with burned-in subtitles and live Explorer verification.

## 2. Human Oversight & Verification
- All testnet faucet funding, QoreChain registration (`GitHub`, `X`, `QoreX` proof transaction `004EC65308708E4C8B4180EC38C93FFC237F76F3E4282AF4BBC3F4CEEF5B1253`), and final submission review were approved and verified by the human builder (`AdminNull0`).
- No mocked on-chain transactions or simulated balances are used anywhere in production; all displayed block heights, balances, and transaction hashes come from live `qorechain-diana` RPC/REST endpoints.
