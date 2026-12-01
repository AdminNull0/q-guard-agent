import { NextRequest, NextResponse } from "next/server";
import { fetchAddressBalances, fetchTestnetTelemetry } from "@/lib/qorechain";

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address")?.trim() || "";
  const [telemetry, balances] = await Promise.all([
    fetchTestnetTelemetry(),
    address ? fetchAddressBalances(address) : Promise.resolve(null),
  ]);

  return NextResponse.json({
    telemetry,
    balances,
  });
}
