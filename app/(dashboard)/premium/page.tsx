import React from "react";
import { isPaymentsEnabled } from "@/infrastructure/security/paymentKillSwitch";
import { PremiumPageClient } from "@/features/premium";

export const dynamic = "force-dynamic";

export default function PremiumPage() {
  const paymentsEnabled = isPaymentsEnabled();
  return <PremiumPageClient paymentsEnabled={paymentsEnabled} />;
}
