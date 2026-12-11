import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CurrentYear } from "@/components/ui/CurrentYear";
import type { SiteConfig } from "@/features/admin/auth-store";
import { extractGoogleMapEmbedUrl } from "@/features/media/validation";
import { BrandLogo } from "../ui/BrandLogo";

interface FooterProps {
  siteConfig?: SiteConfig;
}

export function Footer({ siteConfig }: FooterProps) {
  const primaryPhone = siteConfig?.primaryPhone ?? "+254 (0) 705 789 408";
  const primaryEmail = siteConfig?.primaryEmail ?? "info@elabchemicals.com";
  const cleanPhone = primaryPhone.replace(/[^\d+]/g, "");
  const phoneHref = cleanPhone ? `tel:${cleanPhone}` : null;

  const branches =
    siteConfig && siteConfig.branches.length > 0
      ? siteConfig.branches
      : [
          {
            id: "thika-hq",
            name: "Thika Head Office & Lab",
            address: "Kenyatta Avenue, Munene Area, P.O. Box 1068 - 01000",
            city: "Thika, Kenya",
            phone: primaryPhone,
            email: primaryEmail,
            googleMapEmbedUrl: "",
          },
        ];

  const mappedBranch = branches.find((b) =>
    Boolean(b.googleMapEmbedUrl && extractGoogleMapEmbedUrl(b.googleMapEmbedUrl))
  );
  const safeMapUrl = mappedBranch?.googleMapEmbedUrl
    ? extractGoogleMapEmbedUrl(mappedBranch.googleMapEmbedUrl)
    : null;
  const primaryBranch = mappedBranch ?? branches[0];

  return (
    <footer className="no-print bg-(--color-brand-navy) text-white">
      <div className="mx-auto grid max-w-360 gap-8 px-6 py-12 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <BrandLogo variant="dark" logoUrl={siteConfig?.logoUrl} />
          <p className="mt-4 text-sm text-[#e6f0fa]">
            Effective, Economical &amp; Environmentally Friendly industrial hygiene,
            CIP/SIP sanitation, and process water treatment solutions.
          </p>
          <p className="mt-6 text-xs text-[#93c5fd]">
            © <CurrentYear /> Elab Chemicals Ltd.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            Product Solutions
          </h3>
          <ul className="mt-3 space-y-1 text-sm text-[#e6f0fa]">
            <li>
              <Link
                href="/products?category=personal-hygiene"
                data-hint="Browse personal hygiene and housekeeping"
                className="inline-flex min-h-11 items-center hover:underline"
              >
                Personal Hygiene &amp; Housekeeping
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=cip-sip-sanitizers"
                data-hint="Browse CIP and SIP sanitizers"
                className="inline-flex min-h-11 items-center hover:underline"
              >
                CIP &amp; SIP Sanitizers
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=conveyor-lubricants"
                data-hint="Browse conveyor chain lubricants"
                className="inline-flex min-h-11 items-center hover:underline"
              >
                Conveyor Lubricants
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=process-water-treatment"
                data-hint="Browse boiler and cooling water chemicals"
                className="inline-flex min-h-11 items-center hover:underline"
              >
                Process Water Treatment
              </Link>
            </li>
            <li>
              <Link
                href="/about#code-of-conduct"
                data-hint="Read Elab Code of Conduct"
                className="inline-flex min-h-11 items-center hover:underline"
              >
                Code of Conduct
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            Branches &amp; Contact
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-[#e6f0fa]">
            {branches.map((branch) => (
              <li key={branch.id} className="flex items-start gap-2 py-1">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">
                    {branch.name}
                  </strong>
                  <br />
                  {branch.address}
                  {branch.city ? `, ${branch.city}` : ""}
                </span>
              </li>
            ))}
            {phoneHref && (
              <li className="flex items-center gap-2 tabular-nums">
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <a
                  href={phoneHref}
                  data-hint="Call Elab Chemicals Kenya"
                  className="inline-flex min-h-11 items-center font-semibold text-white hover:underline"
                >
                  {primaryPhone}
                </a>
              </li>
            )}
            {primaryEmail && (
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${primaryEmail}`}
                  data-hint="Email Elab Chemicals support"
                  className="inline-flex min-h-11 items-center hover:underline"
                >
                  {primaryEmail}
                </a>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            Find Us in {primaryBranch?.city?.split(",")[0] || "Thika"}
          </h3>

          {safeMapUrl ? (
            <div className="relative mt-4 h-44 overflow-hidden rounded-[10px] border border-(--color-brand-blue) bg-[#0b2e4f]">
              <iframe
                src={safeMapUrl}
                title={`${primaryBranch?.name ?? "Elab Chemicals"} Google Map`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-full w-full border-0"
              />
              <div className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-2 rounded-md bg-(--color-brand-navy)/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c81e2b] opacity-85" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#c81e2b]" />
                </span>
                <span>{primaryBranch?.name ?? "Thika Head Office"}</span>
              </div>
            </div>
          ) : (
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(
                `${primaryBranch?.name ?? "Elab Chemicals Ltd"} ${primaryBranch?.address ?? "Thika Kenya"}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              data-hint="Open Elab location map"
              className="relative mt-4 flex h-40 items-center justify-center overflow-hidden rounded-[10px] border border-(--color-brand-blue) bg-[#e6f0fa] text-(--color-brand-navy) transition-opacity hover:opacity-95"
            >
              <div
                className="absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />
              <span className="relative flex items-center gap-2 rounded-md bg-(--color-brand-navy) px-3 py-1.5 text-xs font-semibold text-white shadow">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c81e2b] opacity-80" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-[#c81e2b]" />
                </span>
                {primaryBranch?.city || "Thika · Munene Area"} (Open Map)
              </span>
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}