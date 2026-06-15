import type { Metadata } from "next";
import Link from "next/link";
import { PlogGallery } from "@/components/plog-gallery";
import { getAllPlogEntries } from "@/lib/plog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Plog",
  description: "用瀑布流收纳项目现场、日常观察与碎片化记录。",
};

type PlogPageProps = {
  searchParams: Promise<{
    tag?: string;
  }>;
};

function getTagHref(tag?: string) {
  if (!tag) {
    return "/plog";
  }

  return `/plog?tag=${encodeURIComponent(tag)}`;
}

export default async function PlogPage({ searchParams }: PlogPageProps) {
  const { tag } = await searchParams;
  const plogEntries = getAllPlogEntries();
  const tagCounts = new Map<string, number>();

  for (const entry of plogEntries) {
    for (const entryTag of entry.tags) {
      tagCounts.set(entryTag, (tagCounts.get(entryTag) ?? 0) + 1);
    }
  }

  const tagSummaries = Array.from(tagCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort(
      (left, right) =>
        right.count - left.count ||
        left.name.localeCompare(right.name, "zh-CN"),
    );

  const selectedTag = tag && tagCounts.has(tag) ? tag : "";
  const filteredEntries = selectedTag
    ? plogEntries.filter((entry) => entry.tags.includes(selectedTag))
    : plogEntries;
  const photoCount = filteredEntries.reduce(
    (total, entry) => total + entry.media.length,
    0,
  );

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-5 py-6 sm:px-7 lg:px-10 lg:py-8">
      <header className="border-border bg-surface rounded-[1.6rem] border px-5 py-5 shadow-[0_18px_55px_rgba(78,49,26,0.06)] sm:px-6 sm:py-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="text-accent text-[0.64rem] font-semibold tracking-[0.22em] uppercase">
              Plog
            </p>
            <h1 className="text-foreground font-serif text-[1.38rem] leading-[1.08] tracking-[-0.02em] sm:text-[1.56rem]">
              更轻、更密地浏览 plog，点开再看完整图文细节。
            </h1>
            <p className="text-muted max-w-2xl text-[0.84rem] leading-6 sm:text-[0.88rem]">
              列表区只保留必要信息，并且可以直接按标签切换当前浏览范围。
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[0.76rem] font-medium sm:text-[0.8rem]">
            <span className="rounded-full bg-[#211a16] px-3.5 py-2 text-[#f8efe4]">
              {filteredEntries.length} 组内容
            </span>
            <span className="border-border text-foreground rounded-full border bg-white/75 px-3.5 py-2">
              {photoCount} 张图片
            </span>
            <span className="border-border text-foreground rounded-full border bg-white/75 px-3.5 py-2">
              {selectedTag
                ? `当前筛选：#${selectedTag}`
                : `${tagSummaries.length} 个标签`}
            </span>
          </div>
        </div>

        <div className="border-border/70 mt-5 border-t pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-foreground text-[0.84rem] font-semibold">
                按标签筛选
              </p>
              <p className="text-muted mt-1 text-[0.76rem] leading-6 sm:text-[0.8rem]">
                选择一个标签，只看这类 plog。
              </p>
            </div>

            {selectedTag ? (
              <Link
                href="/plog"
                className="text-muted hover:text-accent text-[0.78rem] font-medium"
              >
                清除筛选
              </Link>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/plog"
              className={cn(
                "rounded-full border px-3 py-1.5 text-[0.76rem] transition sm:text-[0.8rem]",
                selectedTag
                  ? "border-border text-muted hover:border-accent hover:text-accent bg-white/72"
                  : "border-[#211a16] bg-[#211a16] text-[#f8efe4]",
              )}
            >
              全部
              <span className="ml-2 opacity-70">{plogEntries.length}</span>
            </Link>

            {tagSummaries.map((tagSummary) => {
              const isActive = tagSummary.name === selectedTag;

              return (
                <Link
                  key={tagSummary.name}
                  href={getTagHref(tagSummary.name)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[0.76rem] transition sm:text-[0.8rem]",
                    isActive
                      ? "border-[#211a16] bg-[#211a16] text-[#f8efe4]"
                      : "border-border text-muted hover:border-accent hover:text-accent bg-white/72",
                  )}
                >
                  #{tagSummary.name}
                  <span className="ml-2 opacity-70">{tagSummary.count}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      <PlogGallery items={filteredEntries} />
    </main>
  );
}
