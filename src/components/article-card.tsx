import Link from "next/link";
import { PostSummary } from "@/lib/posts";

type ArticleCardProps = {
  post: PostSummary;
};

export function ArticleCard({ post }: ArticleCardProps) {
  return (
    <article className="group border-border rounded-[1.6rem] border bg-white/70 p-5 shadow-[0_18px_55px_rgba(78,49,26,0.06)] backdrop-blur transition-transform duration-200 hover:-translate-y-1">
      <div className="text-muted flex flex-wrap items-center gap-3 text-[0.76rem]">
        <time dateTime={post.date}>{post.dateLabel}</time>
        <span className="bg-accent/60 h-1 w-1 rounded-full" />
        <span>{post.readingTimeText}</span>
      </div>

      <div className="mt-4 space-y-2.5">
        <h3 className="text-foreground font-serif text-[1.04rem] leading-[1.24] tracking-[-0.015em] sm:text-[1.1rem]">
          <Link href={`/posts/${post.slug}`} className="hover:text-accent">
            {post.title}
          </Link>
        </h3>
        <p className="text-muted text-[0.86rem] leading-7">
          {post.description}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <Link
            key={tag.slug}
            href={`/tags/${tag.slug}`}
            className="border-border text-muted hover:border-accent hover:text-accent rounded-full border px-3 py-1 text-[0.66rem] font-medium tracking-[0.1em] uppercase"
          >
            {tag.name}
          </Link>
        ))}
      </div>
    </article>
  );
}
