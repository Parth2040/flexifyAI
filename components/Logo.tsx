import Link from "next/link";

/** flexify ai mark: an indigo gradient tile with a stylised "f" + wordmark. */
export function LogoMark({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="flexify-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#818cf8" />
          <stop offset="0.55" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#3730a3" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#flexify-mark)" />
      <path
        d="M19.5 8.5c-3 0-4.5 1.6-4.5 4.6V24M11.5 15h8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="22" r="2" fill="#c7d2fe" />
    </svg>
  );
}

export default function Logo({ withWord = true }: { withWord?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="flexify ai home">
      <LogoMark />
      {withWord && (
        <span className="text-[17px] font-extrabold tracking-tight text-fg">
          flexify<span className="text-accent"> ai</span>
        </span>
      )}
    </Link>
  );
}
