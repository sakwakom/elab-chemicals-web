"use client";

import { useState } from "react";
import { Check, Copy, Mail, MessageCircle, Share2 } from "lucide-react";

interface ArticleShareBarProps {
  title: string;
  url: string;
  excerpt: string;
}

export function ArticleShareBar({ title, url, excerpt }: ArticleShareBarProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const whatsappText = encodeURIComponent(`${title}\n${excerpt}\n${url}`);
  const mailBody = encodeURIComponent(`${title}\n\n${excerpt}\n\nRead full guide: ${url}`);

  const shareLinks = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${whatsappText}`,
      hint: "Share article on WhatsApp",
      className:
        "border-emerald-200 bg-emerald-50 text-[var(--color-eco)] hover:bg-emerald-100",
      icon: <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      hint: "Share article on LinkedIn",
      className:
        "border-blue-200 bg-blue-50 text-[#0A66C2] hover:bg-blue-100",
      icon: null,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      hint: "Share article on X",
      className:
        "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]",
      icon: null,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      hint: "Share article on Facebook",
      className:
        "border-blue-200 bg-blue-50 text-[#1877F2] hover:bg-blue-100",
      icon: null,
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      hint: "Share article on Telegram",
      className:
        "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100",
      icon: null,
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodedTitle}&body=${mailBody}`,
      hint: "Share article via Email",
      className:
        "border-[var(--color-border)] bg-white text-[var(--color-brand-navy)] hover:bg-[var(--color-surface)]",
      icon: <Mail className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      })
      .catch(() => {});
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--color-border)] bg-white p-4">
      <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--color-brand-navy)] uppercase">
        <Share2 className="h-4 w-4 text-[var(--color-brand-blue)]" aria-hidden="true" />
        <span>Share Technical Guide</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {shareLinks.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.label === "Email" ? undefined : "_blank"}
            rel={item.label === "Email" ? undefined : "noopener noreferrer"}
            data-hint={item.hint}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-semibold transition-colors ${item.className}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </a>
        ))}

        <button
          type="button"
          onClick={handleCopy}
          data-hint="Copy article link to clipboard"
          data-hint-align="right"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--color-eco)]" aria-hidden="true" />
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