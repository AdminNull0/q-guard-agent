import { NextRequest, NextResponse } from "next/server";
import { signAndVerifyHybridIntent, SpendingRule } from "@/lib/qorechain";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const intentText = String(body?.intentText ?? "").trim();
    const amountQor = Number(body?.amountQor ?? 0);
    const denom = String(body?.denom ?? "uqor").trim();
    const simulateQDayCompromise = Boolean(body?.simulateQDayCompromise);
    const rule: SpendingRule = {
      enabled: Boolean(body?.rule?.enabled ?? true),
      maxPerTxQor: Number(body?.rule?.maxPerTxQor ?? 50),
      dailyLimitQor: Number(body?.rule?.dailyLimitQor ?? 200),
      spentTodayQor: Number(body?.rule?.spentTodayQor ?? 0),
      allowedDenoms: Array.isArray(body?.rule?.allowedDenoms)
        ? body.rule.allowedDenoms.map(String)
        : ["uqor"],
      requirePqcHybrid: Boolean(body?.rule?.requirePqcHybrid ?? true),
    };

    if (!intentText) {
      return NextResponse.json({ error: "intentText is required" }, { status: 400 });
    }

    const result = signAndVerifyHybridIntent({
      intentText,
      amountQor,
      denom,
      rule,
      simulateQDayCompromise,
    });

    return NextResponse.json({
      ...result,
      policyEngine: "Q-Guard Fail-Closed SpendingRule v1",
      pqcAlgorithm: "ML-DSA-87 (Dilithium-5) + secp256k1",
      hashAlgorithm: "SHAKE-256",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to evaluate agent intent" },
      { status: 500 }
    );
  }
}
