interface PrintBrandLayerProps {
  logoUrl?: string;
  primaryPhone?: string;
  primaryEmail?: string;
}

export function PrintBrandLayer({
  logoUrl = "/images/elab-logo.jpg",
  primaryPhone = "+254 (0) 705 789 408",
  primaryEmail = "info@elabchemicals.com",
}: PrintBrandLayerProps) {
  const src = logoUrl.trim() || "/images/elab-logo.jpg";

  return (
    <>
      {/* Official ELAB Letterhead Sheet Header (Visible Only When Printing) */}
      <div
        aria-hidden="true"
        className="print-only-letterhead hidden items-center justify-between border-b-2 border-[#0f3d68] px-6 py-4"
      >
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt="Elab Chemicals Ltd"
            className="h-11 w-auto object-contain"
          />
          <div>
            <p className="text-sm font-extrabold text-[#0f3d68]">
              ELAB CHEMICALS LIMITED
            </p>
            <p className="text-[11px] text-[#4b5563]">
              Effective, Economical &amp; Environmentally Friendly Hygiene Solutions
            </p>
          </div>
        </div>
        <div className="text-right text-[11px] text-[#4b5563]">
          <p className="font-semibold text-[#0f3d68]">
            Kenyatta Avenue, Munene Area · P.O. Box 1068 - 01000, Thika
          </p>
          <p>
            Tel: {primaryPhone} · Email: {primaryEmail}
          </p>
        </div>
      </div>

      {/* Centered Diagonal 30% Logo Watermark (Visible Only When Printing) */}
      <div aria-hidden="true" className="print-only-watermark hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          className="w-[420px] max-w-[70vw] -rotate-30 object-contain select-none"
        />
      </div>
    </>
  );
}