import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "../ui/BrandLogo";
import { CurrentYear } from "@/components/ui/CurrentYear";


export function Footer() {
  return (
    <footer className="no-print bg-[var(--color-brand-navy)] text-white">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-6 py-12 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Column 1: Brand */}
        <div>
          <BrandLogo variant="dark" />
          <p className="mt-4 text-sm text-[#e6f0fa]">
            Effective, Economical &amp; Environmentally Friendly industrial hygiene,
            CIP/SIP sanitation, and process water treatment solutions.
          </p>
          <p className="mt-6 text-xs text-[#93c5fd]">
           © <CurrentYear /> Elab Chemicals Ltd.
          </p>
        </div>

        {/* Column 2: Solutions */}
        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            Product Solutions
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#e6f0fa]">
            <li>
              <Link href="/products?category=personal-hygiene" className="hover:underline">
                Personal Hygiene &amp; Housekeeping
              </Link>
            </li>
            <li>
              <Link href="/products?category=cip-sip-sanitizers" className="hover:underline">
                CIP &amp; SIP Sanitizers
              </Link>
            </li>
            <li>
              <Link href="/products?category=conveyor-lubricants" className="hover:underline">
                Conveyor Lubricants
              </Link>
            </li>
            <li>
              <Link href="/products?category=process-water-treatment" className="hover:underline">
                Process Water Treatment
              </Link>
            </li>
            <li>
              <Link href="/about#code-of-conduct" className="hover:underline">
                Code of Conduct
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Head Office */}
        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            Head Office &amp; Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-[#e6f0fa]">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Kenyatta Avenue, Munene Area
                <br />
                P.O. Box 1068 - 01000, Thika, Kenya
              </span>
            </li>
            <li className="flex items-center gap-2 tabular-nums">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <a href="tel:+254705789408" className="font-semibold text-white hover:underline">
                +254 (0) 705 789 408
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <a href="mailto:info@elabchemicals.com" className="hover:underline">
                info@elabchemicals.com
              </a>
            </li>
          </ul>
        </div>

        {/* Column 4: Beaming Thika Map */}
        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            Find Us in Thika
          </h3>
          <a
            href="https://maps.google.com/?q=Elab+Chemicals+Ltd+Thika+Kenya"
            target="_blank"
            rel="noopener noreferrer"
            className="relative mt-4 flex h-36 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--color-brand-blue)] bg-[#e6f0fa] text-[var(--color-brand-navy)] transition-opacity hover:opacity-95"
          >
            <div
              className="absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />
            <span className="relative flex items-center gap-2 rounded-[6px] bg-[var(--color-brand-navy)] px-3 py-1.5 text-xs font-semibold text-white shadow">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c81e2b] opacity-80" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#c81e2b]" />
              </span>
              Thika · Munene Area (Open Map)
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}