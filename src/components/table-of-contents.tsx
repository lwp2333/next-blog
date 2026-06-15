import { TableOfContentsItem } from "@/lib/posts";

type TableOfContentsProps = {
  items: TableOfContentsItem[];
};

export function TableOfContents({ items }: TableOfContentsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="border-border rounded-[1.5rem] border bg-white/65 p-5 shadow-[0_18px_55px_rgba(78,49,26,0.06)] backdrop-blur">
        <p className="text-accent text-[0.64rem] font-semibold tracking-[0.22em] uppercase">
          On This Page
        </p>
        <nav className="mt-4" aria-label="Table of contents">
          <ul className="space-y-3 text-[0.82rem] leading-6">
            {items.map((item) => (
              <li key={item.id} className={item.level === 3 ? "ml-4" : ""}>
                <a
                  href={`#${item.id}`}
                  className="text-muted hover:text-accent block"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
