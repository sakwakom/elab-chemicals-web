import Image from "next/image";

interface BrandLogoProps {
  variant?: "light" | "dark";
  logoUrl?: string;
}

export function BrandLogo({
  variant = "light",
  logoUrl = "/images/elab-logo.jpg",
}: BrandLogoProps) {
  const src = logoUrl.trim() || "/images/elab-logo.jpg";

  return (
    <span
      className={
        variant === "dark"
          ? "inline-flex items-center rounded-[6px] bg-white px-2.5 py-1"
          : "inline-flex items-center"
      }
    >
      <Image
        src={src}
        alt="Elab Chemicals Ltd logo"
        width={136}
        height={44}
        unoptimized={src.startsWith("https://")}
        priority
        className="h-9 w-auto object-contain"
      />
    </span>
  );
}