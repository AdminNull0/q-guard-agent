import assert from "node:assert/strict";
import test from "node:test";
import {
  evaluateSpendingRule,
  signAndVerifyHybridIntent,
  type SpendingRule,
} from "../src/lib/qorechain.ts";

const BASE_RULE: SpendingRule = {
  enabled: true,
  maxPerTxQor: 5,
  dailyLimitQor: 15,
  spentTodayQor: 2,
  allowedDenoms: ["uqor", "QOR"],
  requirePqcHybrid: true,
};

test("evaluateSpendingRule fails closed when disabled", () => {
  const res = evaluateSpendingRule({ ...BASE_RULE, enabled: false }, 1, "QOR");
  assert.equal(res.allowed, false);
  assert.match(res.reason, /FAIL-CLOSED/);
});

test("evaluateSpendingRule blocks disallowed denom", () => {
  const res = evaluateSpendingRule(BASE_RULE, 1, "USDT");
  assert.equal(res.allowed, false);
  assert.match(res.reason, /DENOM_BLOCKED/);
});

test("evaluateSpendingRule rejects zero, negative, and NaN amounts", () => {
  for (const bad of [0, -1, Number.NaN]) {
    const res = evaluateSpendingRule(BASE_RULE, bad, "QOR");
    assert.equal(res.allowed, false);
    assert.match(res.reason, /INVALID_AMOUNT/);
  }
});

test("evaluateSpendingRule enforces maxPerTxQor cap", () => {
  const res = evaluateSpendingRule(BASE_RULE, 6, "QOR");
  assert.equal(res.allowed, false);
  assert.match(res.reason, /PER_TX_CAP_EXCEEDED/);
});

test("evaluateSpendingRule enforces rolling dailyLimitQor cap", () => {
  const nearLimitRule: SpendingRule = { ...BASE_RULE, spentTodayQor: 12 };
  const res = evaluateSpendingRule(nearLimitRule, 4, "QOR");
  assert.equal(res.allowed, false);
  assert.match(res.reason, /DAILY_LIMIT_EXCEEDED/);
});

test("evaluateSpendingRule approves valid scoped intent", () => {
  const res = evaluateSpendingRule(BASE_RULE, 3, "QOR");
  assert.equal(res.allowed, true);
  assert.equal(res.reason, "WITHIN_SCOPED_RULE");
});

test("signAndVerifyHybridIntent verifies genuine secp256k1 + ML-DSA-87 + SHAKE-256", () => {
  const out = signAndVerifyHybridIntent({
    intentText: "Pay verified validator compute invoice",
    amountQor: 2.5,
    denom: "QOR",
    rule: BASE_RULE,
  });

  assert.equal(out.ruleCheck.allowed, true);
  assert.equal(out.classicalValid, true);
  assert.equal(out.pqValid, true);
  assert.equal(out.hybridApproved, true);
  assert.equal(out.qDayBlocked, false);
  assert.ok(out.agentAddress.startsWith("qor1"), `Expected qor1 prefix, got ${out.agentAddress}`);
  assert.match(out.agentEvmAddress, /^0x[0-9a-fA-F]{40}$/);
  assert.match(out.digestHex, /^[0-9a-fA-F]{64}$/);
  assert.ok(out.mlDsaPubKeyBytes > 0);
  assert.ok(out.mlDsaSigBytes > 0);
});

test("signAndVerifyHybridIntent blocks Q-Day drill when classical succeeds but ML-DSA-87 fails", () => {
  const out = signAndVerifyHybridIntent({
    intentText: "Attempted classical-only drain",
    amountQor: 2.5,
    denom: "QOR",
    rule: BASE_RULE,
    simulateQDayCompromise: true,
  });

  assert.equal(out.classicalValid, true);
  assert.equal(out.pqValid, false);
  assert.equal(out.hybridApproved, false);
  assert.equal(out.qDayBlocked, true);
});

test("signAndVerifyHybridIntent denies hybridApproved when SpendingRule is violated even with valid PQC sigs", () => {
  const out = signAndVerifyHybridIntent({
    intentText: "Oversized transfer above per-tx cap",
    amountQor: 10,
    denom: "QOR",
    rule: BASE_RULE,
  });

  assert.equal(out.classicalValid, true);
  assert.equal(out.pqValid, true);
  assert.equal(out.ruleCheck.allowed, false);
  assert.equal(out.hybridApproved, false);
});
