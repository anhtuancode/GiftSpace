// frontend/src/components/ui/brand-logo.tsx
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  badge?: string;
  showText?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/",
  size = "md",
  badge,
  showText = true,
  className = "",
}: BrandLogoProps) {
  const iconSizes = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-11 h-11",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl sm:text-2xl",
    lg: "text-2xl sm:text-3xl",
  };

  const content = (
    <span className={`inline-flex items-center gap-2.5 group select-none ${className}`}>
      <span
        className={`${iconSizes[size]} rounded-xl border border-primary/20 bg-primary/5 dark:bg-[#23151d] flex items-center justify-center p-1 shadow-2xs group-hover:scale-105 transition-transform shrink-0`}
      >
        <img
          src="/icons/giftspace-logo.svg"
          alt="GiftSpace Logo"
          className="w-full h-full object-contain"
        />
      </span>

      {showText && (
        <span
          className={`font-serif ${textSizes[size]} font-bold tracking-tight text-foreground leading-none`}
        >
          Gift<span className="font-sans font-semibold text-primary">Space</span>
        </span>
      )}

      {badge && (
        <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-[#fce4e8] dark:bg-badge-bg dark:border dark:border-badge-border text-primary dark:text-badge-text">
          {badge}
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center">
      {content}
    </Link>
  );
}
