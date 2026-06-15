import Link from "next/link";

type PaginationControlsProps = {
  basePath: string;
  currentPage: number;
  totalPages: number;
  query?: string;
};

function buildHref(basePath: string, page: number, query?: string) {
  const params = new URLSearchParams();

  if (query) {
    params.set("q", query);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const search = params.toString();
  return search ? `${basePath}?${search}` : basePath;
}

export function PaginationControls({
  basePath,
  currentPage,
  totalPages,
  query,
}: PaginationControlsProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-2"
      aria-label="Pagination"
    >
      <Link
        href={buildHref(basePath, currentPage - 1, query)}
        aria-disabled={currentPage === 1}
        className={
          currentPage === 1
            ? "border-border text-muted pointer-events-none rounded-full border px-4 py-2 text-[0.82rem] opacity-45"
            : "border-border text-foreground hover:border-accent hover:text-accent rounded-full border bg-white/70 px-4 py-2 text-[0.82rem]"
        }
      >
        上一页
      </Link>

      {pages.map((page) => (
        <Link
          key={page}
          href={buildHref(basePath, page, query)}
          aria-current={page === currentPage ? "page" : undefined}
          className={
            page === currentPage
              ? "rounded-full bg-[#211a16] px-4 py-2 text-[0.82rem] font-medium text-[#f8efe4]"
              : "border-border text-foreground hover:border-accent hover:text-accent rounded-full border bg-white/70 px-4 py-2 text-[0.82rem]"
          }
        >
          {page}
        </Link>
      ))}

      <Link
        href={buildHref(basePath, currentPage + 1, query)}
        aria-disabled={currentPage === totalPages}
        className={
          currentPage === totalPages
            ? "border-border text-muted pointer-events-none rounded-full border px-4 py-2 text-[0.82rem] opacity-45"
            : "border-border text-foreground hover:border-accent hover:text-accent rounded-full border bg-white/70 px-4 py-2 text-[0.82rem]"
        }
      >
        下一页
      </Link>
    </nav>
  );
}
