import type { Metadata } from "next";
import { PremiumLegalPageView, PREMIUM_TERMS_DOC } from "@/features/premium";

export const metadata: Metadata = {
  title: PREMIUM_TERMS_DOC.title,
  description: PREMIUM_TERMS_DOC.summary,
};

export default function PremiumTermsPage() {
  return <PremiumLegalPageView docKey="terms" />;
}
