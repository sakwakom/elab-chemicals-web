"use client";

import { useState } from "react";
import { Check, Copy, FileText, Printer, Share2, X } from "lucide-react";

interface FactSheetActionsProps {
  productName: string;
  tdsPdfUrl?: string | null;
}

export function FactSheetActions({
  productName,
  tdsPdfUrl,
}: FactSheetActionsProps) {
  const [copied, setCopied] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleShareWhatsApp = () => {
    const text = `${productName} — Elab Technical Fact Sheet: ${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <>
      <div className="no-print flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          data-hint="Copy link to this fact sheet"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-border) bg-white px-3.5 text-sm font-semibold text-(--color-text) hover:border-(--color-brand-blue)"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-(--color-eco)" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy Link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          data-hint="Share this product sheet on WhatsApp"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-eco) bg-white px-3.5 text-sm font-semibold text-(--color-eco) hover:bg-(--color-surface)"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          data-hint="Print or save A4 PDF sheet"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-brand-blue) bg-white px-3.5 text-sm font-semibold text-(--color-brand-navy) hover:bg-(--color-nav-active-bg)"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print A4
        </button>

        {tdsPdfUrl && (
          <button
            type="button"
            onClick={() => setPdfOpen(true)}
            data-hint="Open official Technical Data Sheet PDF"
            data-hint-align="right"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-(--color-brand-navy) px-3.5 text-sm font-semibold text-white"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            View TDS PDF
          </button>
        )}
      </div>

      {pdfOpen && tdsPdfUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} Official Data Sheet PDF`}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0f3d68]/60 p-4"
        >
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-(--color-border) px-5 py-3">
              <p className="text-base font-bold text-(--color-brand-navy)">
                {productName} — Official Technical Data Sheet (PDF)
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={tdsPdfUrl}
                  download
                  className="inline-flex min-h-10 items-center rounded-md bg-(--color-primary) px-3.5 text-xs font-semibold text-white"
                >
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setPdfOpen(false)}
                  aria-label="Close PDF viewer"
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-(--color-border)"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <iframe
              src={tdsPdfUrl}
              title={`${productName} Data Sheet`}
              className="flex-1 w-full bg-(--color-surface)"
            />
          </div>
        </div>
      )}
    </>
  );
}