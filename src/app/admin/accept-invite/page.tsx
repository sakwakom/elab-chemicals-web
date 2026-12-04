import { Suspense } from "react";
import { AcceptInviteClient } from "@/components/admin/AcceptInviteClient";

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-6 py-16 text-sm text-[var(--color-muted)]">
          Loading invite setup...
        </div>
      }
    >
      <AcceptInviteClient />
    </Suspense>
  );
}