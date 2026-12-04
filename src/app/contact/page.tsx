import { Suspense } from "react";
import { ContactFormClient } from "@/components/contact/ContactFormClient";

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 text-sm text-[var(--color-muted)]">
          Loading contact form...
        </div>
      }
    >
      <ContactFormClient />
    </Suspense>
  );
}