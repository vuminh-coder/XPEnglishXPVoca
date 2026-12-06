import type { Metadata } from "next";
import { PremiumLegalPageView, PREMIUM_PRIVACY_DOC } from "@/features/premium";

export const metadata: Metadata = {
  title: PREMIUM_PRIVACY_DOC.title,
  description: PREMIUM_PRIVACY_DOC.summary,
};

export default function PremiumPrivacyPage() {
  return <PremiumLegalPageView docKey="privacy" />;
}
