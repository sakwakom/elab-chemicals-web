import { Suspense } from "react";
import { ResetPasswordClient } from "@/components/admin/ResetPasswordClient";

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-6 py-16 text-sm text-(--color-muted)">
          Loading password reset...
        </div>
      }
    >
      <ResetPasswordClient />
    </Suspense>
  );
}