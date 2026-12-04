import Image from "next/image";

interface BrandLogoProps {
  variant?: "light" | "dark";
}

export function BrandLogo({ variant = "light" }: BrandLogoProps) {
  return (
    <span
      className={
        variant === "dark"
          ? "inline-flex items-center rounded-[6px] bg-white px-2.5 py-1"
          : "inline-flex items-center"
      }
    >
      <Image
        src="/images/elab-logo.jpg"
        alt="Elab Chemicals Ltd logo"
        width={136}
        height={44}
        priority
        className="h-9 w-auto object-contain"
      />
    </span>
  );
}