import { Suspense } from "react";
import { connection } from "next/server";
import { ContactFormClient } from "@/components/contact/ContactFormClient";
import { PageShellSkeleton } from "@/components/ui/Skeleton";
import { getSiteConfig } from "@/features/admin/auth-store";

async function ContactPageContent() {
  await connection();
  const siteConfig = getSiteConfig();

  return (
    <ContactFormClient
      primaryPhone={siteConfig.primaryPhone}
      primaryEmail={siteConfig.primaryEmail}
      whatsappNumber={siteConfig.whatsappNumber}
      branches={siteConfig.branches}
    />
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <ContactPageContent />
    </Suspense>
  );
}