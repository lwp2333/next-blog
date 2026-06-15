"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(33,26,22,0.08)] bg-[rgba(251,245,238,0.84)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-6 py-3 sm:px-8 lg:px-12">
        <Link href="/" className="min-w-0">
          <p className="text-accent text-[0.62rem] font-semibold tracking-[0.22em] uppercase">
            {siteConfig.author}
          </p>
          <p className="text-foreground truncate font-serif text-[1.18rem] tracking-[-0.02em]">
            {siteConfig.name}
          </p>
        </Link>

        <nav className="flex flex-wrap items-center justify-end gap-1.5 text-[0.78rem]">
          {siteConfig.navigation.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3 py-1.5 font-medium",
                  isActive
                    ? "bg-[#211a16] text-[#f8efe4]"
                    : "text-muted hover:text-foreground hover:bg-white/70",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
