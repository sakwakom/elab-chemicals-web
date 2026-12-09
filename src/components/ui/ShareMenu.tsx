"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Mail, MessageCircle, Share2 } from "lucide-react";

interface ShareMenuProps {
  title: string;
  excerpt?: string;
  url?: string;
  variant?: "dropdown" | "bar";
  heading?: string;
}

export function ShareMenu({
  title,
  excerpt = "",
  url,
  variant = "dropdown",
  heading = "Share Technical Guide",
}: ShareMenuProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const resolveUrl = () => {
    if (url) return url;
    if (typeof window !== "undefined") return window.location.href;
    return "https://elabchemicals.com";
  };

  const targetUrl = resolveUrl();
  const encodedUrl = encodeURIComponent(targetUrl);
  const encodedTitle = encodeURIComponent(title);
  const bodySnippet = excerpt ? `${title}\n${excerpt}\n` : `${title}\n`;
  const whatsappText = encodeURIComponent(`${bodySnippet}${targetUrl}`);
  const mailBody = encodeURIComponent(
    `${title}\n\n${excerpt ? `${excerpt}\n\n` : ""}View details: ${targetUrl}`
  );

  const channels = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${whatsappText}`,
      className: "border-emerald-200 bg-emerald-50 text-(--color-eco) hover:bg-emerald-100",
      icon: <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodedTitle}&body=${mailBody}`,
      className:
        "border-(--color-border) bg-white text-(--color-brand-navy) hover:bg-(--color-surface)",
      icon: <Mail className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      className: "border-blue-200 bg-blue-50 text-[#0A66C2] hover:bg-blue-100",
      icon: null,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      className:
        "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:bg-(--color-surface-alt)",
      icon: null,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      className: "border-blue-200 bg-blue-50 text-[#1877F2] hover:bg-blue-100",
      icon: null,
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      className: "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100",
      icon: null,
    },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resolveUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  if (variant === "bar") {
    return (
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--color-border) bg-white p-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-(--color-brand-navy) uppercase">
          <Share2 className="h-4 w-4 text-(--color-brand-blue)" aria-hidden="true" />
          <span>{heading}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {channels.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.label === "Email" ? undefined : "_blank"}
              rel={item.label === "Email" ? undefined : "noopener noreferrer"}
              data-hint={`Share via ${item.label}`}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-[6px] border px-3 text-xs font-semibold transition-colors ${item.className}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </a>
          ))}

          <button
            type="button"
            onClick={handleCopy}
            data-hint="Copy link to clipboard"
            data-hint-align="right"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] border border-(--color-border) bg-(--color-surface) px-3 text-xs font-semibold text-(--color-text) hover:bg-(--color-surface-alt)"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-(--color-eco)" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={boxRef} className="no-print relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        data-hint="Share via WhatsApp, Email or Socials"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-eco) bg-white px-3.5 text-sm font-semibold text-(--color-eco) hover:bg-(--color-surface)"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        <span>Share</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-(--color-border) bg-white p-2 shadow-lg"
        >
          <p className="px-2 py-1 text-[11px] font-bold tracking-wider text-(--color-muted) uppercase">
            Share via
          </p>
          <div className="mt-1 space-y-1">
            {channels.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.label === "Email" ? undefined : "_blank"}
                rel={item.label === "Email" ? undefined : "noopener noreferrer"}
                onClick={() => setOpen(false)}
                className="flex min-h-9 items-center justify-between rounded-md px-2.5 text-xs font-semibold text-(--color-text) hover:bg-(--color-nav-active-bg)"
              >
                <span>{item.label}</span>
                {item.icon}
              </a>
            ))}
            <button
              type="button"
              onClick={handleCopy}
              className="flex min-h-9 w-full items-center justify-between rounded-md border-t border-(--color-surface-alt) px-2.5 pt-1 text-xs font-semibold text-(--color-brand-navy) hover:bg-(--color-surface)"
            >
              <span>{copied ? "Link Copied!" : "Copy Share Link"}</span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-(--color-eco)" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}