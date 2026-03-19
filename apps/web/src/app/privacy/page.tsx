import type { Metadata } from "next";
import PageLayout from "@/components/layout/PageLayout";
import PrivacyHero from "@/components/privacy/PrivacyHero";
import PrivacyContent from "@/components/privacy/PrivacyContent";

export const metadata: Metadata = {
  title: "Privacy Policy | Equivly",
  description:
    "Learn how Equivly collects, uses, and protects your personal information when you use our course equivalency and transfer planning platform.",
};

export default function PrivacyPage() {
  return (
    <PageLayout>
      <PrivacyHero />
      <PrivacyContent />
    </PageLayout>
  );
}
