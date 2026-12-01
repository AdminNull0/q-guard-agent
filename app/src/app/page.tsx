"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";

interface Telemetry {
  chainId: string;
  evmChainId: number;
  evmBlockNumber: string | null;
  cosmosHeight: string | null;
  cosmosTime: string | null;
  healthy: boolean;
}

interface ExecutionResult {
  agentAddress: string;
  digestHex: string;
  classicalValid: boolean;
  pqValid: boolean;
  ruleCheck: { allowed: boolean; reason: string };
  hybridApproved: boolean;
  mlDsaPubKeyBytes: number;
  mlDsaSigBytes: number;
  qDayBlocked: boolean;
  policyEngine: string;
  pqcAlgorithm: string;
  hashAlgorithm: string;
}

export default function QGuardDashboard() {
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState(true);
  const [lookupAddress, setLookupAddress] = useState("");
  const [balanceInfo, setBalanceInfo] = useState<{
    cosmosBalances: Array<{ denom: string; amount: string }>;
    evmBalanceQor: string | null;
  } | null>(null);

  // Fail-closed SpendingRule state
  const [ruleEnabled, setRuleEnabled] = useState(true);
  const [maxPerTxQor, setMaxPerTxQor] = useState(25);
  const [dailyLimitQor, setDailyLimitQor] = useState(100);
  const [spentTodayQor, setSpentTodayQor] = useState(10);
  const [requirePqcHybrid, setRequirePqcHybrid] = useState(true);

  // Agent Intent state
  const [intentText, setIntentText] = useState(
    "Rebalance 15 QOR from Treasury Vault to Liquidity Lane"
  );
  const [amountQor, setAmountQor] = useState(15);
  const [executing, setExecuting] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTelemetry = useCallback(async (addr?: string) => {
    setLoadingTelemetry(true);
    try {
      const qs = addr ? `?address=${encodeURIComponent(addr)}` : "";
      const res = await fetch(`/api/telemetry${qs}`);
      const data = await res.json();
      setTelemetry(data.telemetry);
      if (data.balances) {
        setBalanceInfo(data.balances);
      }
    } catch {
      // Handled via telemetry.healthy === false
    } finally {
      setLoadingTelemetry(false);
    }
  }, []);

  useEffect(() => {
    loadTelemetry();
  }, [loadTelemetry]);

  async function runAgentExecution(simulateQDayCompromise: boolean) {
    setExecuting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/agent/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intentText,
          amountQor,
          denom: "uqor",
          simulateQDayCompromise,
          rule: {
            enabled: ruleEnabled,
            maxPerTxQor,
            dailyLimitQor,
            spentTodayQor,
            allowedDenoms: ["uqor"],
            requirePqcHybrid,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Execution failed");
      } else {
        setResult(data);
        if (data.hybridApproved) {
          setSpentTodayQor((prev) => prev + amountQor);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error");
    } finally {
      setExecuting(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-semibold tracking-tight">Q-Guard Agent</h1>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
              ML-DSA-87 + SpendingRule
            </span>
          </div>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Post-Quantum Scoped AI Treasury &amp; Q-Day Kill-Switch on{" "}
            <code className="text-emerald-300">qorechain-diana</code> (EVM 9800)
          </p>
        </div>

        <button
          onClick={() => loadTelemetry(lookupAddress)}
          disabled={loadingTelemetry}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-elevated)] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingTelemetry ? "animate-spin" : ""}`} />
          Sync Testnet
        </button>
      </header>

      {/* Live Testnet Telemetry Bar */}
      <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Network Status</span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                telemetry?.healthy ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <span className="text-sm font-medium">
              {telemetry?.healthy ? "qorechain-diana Live" : "Connecting…"}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">EVM Block (Chain 9800)</div>
          <div className="mt-2 font-mono text-lg font-semibold tabular-nums">
            {telemetry?.evmBlockNumber ?? "—"}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Cosmos Height</div>
          <div className="mt-2 font-mono text-lg font-semibold tabular-nums">
            {telemetry?.cosmosHeight ?? "—"}
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Fail-Closed SpendingRule + Address Lookup */}
        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-emerald-400" />
                <h2 className="text-sm font-semibold">Fail-Closed SpendingRule</h2>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={ruleEnabled}
                  onChange={(e) => setRuleEnabled(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span>{ruleEnabled ? "Enabled" : "Disabled (Blocks All)"}</span>
              </label>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                  Max Per-Tx Cap (QOR)
                </label>
                <input
                  type="number"
                  value={maxPerTxQor}
                  onChange={(e) => setMaxPerTxQor(Number(e.target.value))}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                    Daily Limit (QOR)
                  </label>
                  <input
                    type="number"
                    value={dailyLimitQor}
                    onChange={(e) => setDailyLimitQor(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                    Spent Today (QOR)
                  </label>
                  <input
                    type="number"
                    value={spentTodayQor}
                    onChange={(e) => setSpentTodayQor(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs">
                <span>Require ML-DSA-87 Hybrid Signature</span>
                <input
                  type="checkbox"
                  checked={requirePqcHybrid}
                  onChange={(e) => setRequirePqcHybrid(e.target.checked)}
                  className="accent-emerald-500"
                />
              </label>
            </div>
          </div>

          {/* Live Address Balance Lookup */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="mb-3 text-sm font-semibold">Live Testnet Balance Lookup</h2>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="qore1... or 0x..."
                value={lookupAddress}
                onChange={(e) => setLookupAddress(e.target.value)}
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs focus:border-emerald-500 focus:outline-none"
              />
              <button
                onClick={() => loadTelemetry(lookupAddress)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium hover:border-emerald-500/50"
              >
                Query
              </button>
            </div>
            {balanceInfo && (
              <div className="mt-3 rounded-lg bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-secondary)]">
                {balanceInfo.evmBalanceQor !== null
                  ? `EVM Balance: ${balanceInfo.evmBalanceQor} QOR`
                  : balanceInfo.cosmosBalances.length > 0
                  ? balanceInfo.cosmosBalances
                      .map((b) => `${b.amount} ${b.denom}`)
                      .join(", ")
                  : "0 uqor (or address not funded on qorechain-diana)"}
              </div>
            )}
          </div>
        </section>

        {/* Right Column: AI Agent Execution + Q-Day Drill */}
        <section className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold">AI Agent Treasury Intent</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                  Agent Intent / Rationale
                </label>
                <input
                  type="text"
                  value={intentText}
                  onChange={(e) => setIntentText(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                  Execution Amount (QOR)
                </label>
                <input
                  type="number"
                  value={amountQor}
                  onChange={(e) => setAmountQor(Number(e.target.value))}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                <button
                  onClick={() => runAgentExecution(false)}
                  disabled={executing}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Sign &amp; Verify Hybrid (ML-DSA-87)
                </button>

                <button
                  onClick={() => runAgentExecution(true)}
                  disabled={executing}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                >
                  <ShieldAlert className="h-4 w-4" />
                  Q-Day Drill: Compromise secp256k1
                </button>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
              {errorMsg}
            </div>
          )}

          {/* Cryptographic & Policy Verification Output */}
          {result && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold">Verification Attestation</h3>
                </div>
                {result.hybridApproved ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    APPROVED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {result.qDayBlocked ? "Q-DAY ATTACK BLOCKED" : "REJECTED"}
                  </span>
                )}
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                <div className="flex justify-between rounded-lg bg-[var(--bg-canvas)] p-2.5">
                  <span className="text-[var(--text-secondary)]">Agent Address</span>
                  <span className="text-emerald-300">{result.agentAddress}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-[var(--bg-canvas)] p-2.5">
                  <span className="text-[var(--text-secondary)]">SpendingRule</span>
                  <span
                    className={
                      result.ruleCheck.allowed ? "text-emerald-300" : "text-rose-300"
                    }
                  >
                    {result.ruleCheck.reason}
                  </span>
                </div>
                <div className="flex justify-between rounded-lg bg-[var(--bg-canvas)] p-2.5">
                  <span className="text-[var(--text-secondary)]">secp256k1 Layer</span>
                  <span
                    className={
                      result.classicalValid ? "text-emerald-300" : "text-rose-300"
                    }
                  >
                    {result.classicalValid ? "VALID" : "INVALID"}
                  </span>
                </div>
                <div className="flex justify-between rounded-lg bg-[var(--bg-canvas)] p-2.5">
                  <span className="text-[var(--text-secondary)]">
                    ML-DSA-87 Layer ({result.mlDsaSigBytes}B sig)
                  </span>
                  <span className={result.pqValid ? "text-emerald-300" : "text-rose-300"}>
                    {result.pqValid ? "VALID" : "FAILED / FORGED"}
                  </span>
                </div>
                <div className="rounded-lg bg-[var(--bg-canvas)] p-2.5">
                  <div className="mb-1 text-[var(--text-secondary)]">SHAKE-256 Digest</div>
                  <div className="break-all text-[11px] text-slate-300">
                    {result.digestHex}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
