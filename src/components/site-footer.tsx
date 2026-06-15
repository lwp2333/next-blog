import Link from "next/link";
import { getSiteUrl, siteConfig } from "@/lib/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[rgba(33,26,22,0.08)] bg-[rgba(255,251,245,0.76)]">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-8 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:px-12">
        <div className="space-y-3">
          <p className="text-accent text-[0.64rem] font-semibold tracking-[0.22em] uppercase">
            {siteConfig.name}
          </p>
          <p className="text-foreground max-w-2xl font-serif text-[1.06rem] leading-[1.24] tracking-[-0.01em] sm:text-[1.14rem]">
            {siteConfig.headline}
          </p>
          <p className="text-muted max-w-2xl text-[0.86rem] leading-7">
            {siteConfig.about.intro}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-foreground text-[0.84rem] font-semibold">
              站内入口
            </p>
            <div className="mt-3 flex flex-col gap-2 text-[0.82rem]">
              {siteConfig.navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-muted hover:text-accent"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-foreground text-[0.84rem] font-semibold">
              订阅与索引
            </p>
            <div className="mt-3 flex flex-col gap-2 text-[0.82rem]">
              <Link href="/rss.xml" className="text-muted hover:text-accent">
                RSS Feed
              </Link>
              <Link
                href="/sitemap.xml"
                className="text-muted hover:text-accent"
              >
                Sitemap
              </Link>
              <a href={getSiteUrl()} className="text-muted hover:text-accent">
                {getSiteUrl()}
              </a>
            </div>
          </div>
        </div>

        <div className="text-muted text-[0.68rem] leading-6 lg:col-span-2">
          © {year} {siteConfig.author}. Built with Next.js and MDX.
        </div>
      </div>
    </footer>
  );
}
