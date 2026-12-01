import { createPublicClient, defineChain, formatEther, http } from "viem";
import { shake256 } from "@qorechain/pqc";
import {
  addressFromPublicKey,
  classicalKeyFromPrivate,
  classicalSign,
  classicalVerify,
  pqKeyFromSeed,
  pqSign,
  pqVerify,
  toHex,
} from "@qorechain/qoresign";

export const QORECHAIN_TESTNET = {
  chainId: "qorechain-diana",
  evmChainId: 9800,
  denom: "uqor",
  symbol: "QOR",
  restUrl: "https://api-testnet.qore.host",
  rpcUrl: "https://rpc-testnet.qore.host",
  evmRpcUrl: "https://evm-testnet.qore.host",
} as const;

export const qorechainDianaEvm = defineChain({
  id: QORECHAIN_TESTNET.evmChainId,
  name: "QoreChain Diana Testnet",
  nativeCurrency: {
    decimals: 18,
    name: "Qore",
    symbol: "QOR",
  },
  rpcUrls: {
    default: { http: [QORECHAIN_TESTNET.evmRpcUrl] },
  },
});

export const evmClient = createPublicClient({
  chain: qorechainDianaEvm,
  transport: http(QORECHAIN_TESTNET.evmRpcUrl, { timeout: 8000 }),
});

export interface SpendingRule {
  enabled: boolean;
  maxPerTxQor: number;
  dailyLimitQor: number;
  spentTodayQor: number;
  allowedDenoms: string[];
  requirePqcHybrid: boolean;
}

export interface TestnetTelemetry {
  chainId: string;
  evmChainId: number;
  evmBlockNumber: string | null;
  cosmosHeight: string | null;
  cosmosTime: string | null;
  healthy: boolean;
  error?: string;
}

export async function fetchTestnetTelemetry(): Promise<TestnetTelemetry> {
  try {
    const [evmBlock, cosmosRes] = await Promise.all([
      evmClient.getBlockNumber().catch(() => null),
      fetch(`${QORECHAIN_TESTNET.restUrl}/cosmos/base/tendermint/v1beta1/blocks/latest`, {
        signal: AbortSignal.timeout(6000),
      })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]);

    const cosmosHeight = cosmosRes?.block?.header?.height ?? null;
    const cosmosTime = cosmosRes?.block?.header?.time ?? null;

    return {
      chainId: QORECHAIN_TESTNET.chainId,
      evmChainId: QORECHAIN_TESTNET.evmChainId,
      evmBlockNumber: evmBlock !== null ? evmBlock.toString() : null,
      cosmosHeight,
      cosmosTime,
      healthy: evmBlock !== null || cosmosHeight !== null,
    };
  } catch (err) {
    return {
      chainId: QORECHAIN_TESTNET.chainId,
      evmChainId: QORECHAIN_TESTNET.evmChainId,
      evmBlockNumber: null,
      cosmosHeight: null,
      cosmosTime: null,
      healthy: false,
      error: err instanceof Error ? err.message : "Unknown telemetry error",
    };
  }
}

export async function fetchAddressBalances(address: string) {
  const result: {
    address: string;
    cosmosBalances: Array<{ denom: string; amount: string }>;
    evmBalanceQor: string | null;
  } = {
    address,
    cosmosBalances: [],
    evmBalanceQor: null,
  };

  if (address.startsWith("qor1") || address.startsWith("qore1")) {
    try {
      const res = await fetch(
        `${QORECHAIN_TESTNET.restUrl}/cosmos/bank/v1beta1/balances/${encodeURIComponent(address)}`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (res.ok) {
        const data = await res.json();
        result.cosmosBalances = data?.balances ?? [];
      }
    } catch {
      // Ignore network timeout; caller handles empty balances
    }
  } else if (address.startsWith("0x") && address.length === 42) {
    try {
      const bal = await evmClient.getBalance({ address: address as `0x${string}` });
      result.evmBalanceQor = formatEther(bal);
    } catch {
      // Ignore network timeout
    }
  }

  return result;
}

/**
 * Evaluates a proposed agent action against a fail-closed SpendingRule.
 * If rule.enabled is false or any bound is violated, access is denied.
 */
export function evaluateSpendingRule(
  rule: SpendingRule,
  amountQor: number,
  denom: string
): { allowed: boolean; reason: string } {
  if (!rule.enabled) {
    return { allowed: false, reason: "FAIL-CLOSED: SpendingRule is disabled." };
  }
  if (!rule.allowedDenoms.includes(denom)) {
    return {
      allowed: false,
      reason: `DENOM_BLOCKED: '${denom}' is not in allowedDenoms [${rule.allowedDenoms.join(", ")}].`,
    };
  }
  if (amountQor <= 0 || Number.isNaN(amountQor)) {
    return { allowed: false, reason: "INVALID_AMOUNT: Amount must be > 0." };
  }
  if (amountQor > rule.maxPerTxQor) {
    return {
      allowed: false,
      reason: `PER_TX_CAP_EXCEEDED: ${amountQor} QOR > maxPerTxQor (${rule.maxPerTxQor} QOR).`,
    };
  }
  if (rule.spentTodayQor + amountQor > rule.dailyLimitQor) {
    return {
      allowed: false,
      reason: `DAILY_LIMIT_EXCEEDED: ${rule.spentTodayQor + amountQor} QOR > dailyLimitQor (${rule.dailyLimitQor} QOR).`,
    };
  }
  return { allowed: true, reason: "WITHIN_SCOPED_RULE" };
}

/**
 * Generates a deterministic or random hybrid (secp256k1 + ML-DSA-87) agent identity
 * using @qorechain/qoresign and @qorechain/pqc, signs an intent payload, and verifies both layers.
 */
export function signAndVerifyHybridIntent(params: {
  intentText: string;
  amountQor: number;
  denom: string;
  rule: SpendingRule;
  simulateQDayCompromise?: boolean;
}) {
  // 32-byte ephemeral agent seed for demonstration of real ML-DSA-87 + secp256k1
  const seed = new Uint8Array(32);
  crypto.getRandomValues(seed);

  const classical = classicalKeyFromPrivate(seed);
  const pq = pqKeyFromSeed(seed);
  const agentAddress = addressFromPublicKey(classical.publicKey, classical.type);

  const ruleCheck = evaluateSpendingRule(params.rule, params.amountQor, params.denom);

  const payloadObj = {
    chainId: QORECHAIN_TESTNET.chainId,
    agentAddress,
    intent: params.intentText,
    amountQor: params.amountQor,
    denom: params.denom,
    timestamp: new Date().toISOString(),
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payloadObj));
  const digest = shake256(payloadBytes, 32);

  const classicalSig = classicalSign(classical, digest);
  const pqSig = pqSign(pq.secretKey, digest);

  const classicalValid = classicalVerify(
    classical.type,
    classical.publicKey,
    digest,
    classicalSig
  );

  // In Q-Day Drill, attacker compromises secp256k1 but cannot forge ML-DSA-87
  const effectivePqSig = params.simulateQDayCompromise
    ? pqSig.map((b, i) => (i === 0 ? b ^ 0xff : b))
    : pqSig;

  const pqValid = pqVerify(pq.publicKey, digest, effectivePqSig);
  const hybridApproved = ruleCheck.allowed && classicalValid && (!params.rule.requirePqcHybrid || pqValid);

  return {
    agentAddress: agentAddress.bech32,
    agentEvmAddress: agentAddress.hex,
    digestHex: toHex(digest),
    classicalValid,
    pqValid,
    ruleCheck,
    hybridApproved,
    mlDsaPubKeyBytes: pq.publicKey.length,
    mlDsaSigBytes: pqSig.length,
    qDayBlocked: Boolean(params.simulateQDayCompromise && classicalValid && !pqValid),
  };
}
