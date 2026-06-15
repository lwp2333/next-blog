export const siteConfig = {
  name: "五边形的男人",
  headline: "把写作、项目和思考整理成可持续发布的个人博客。",
  description:
    "一个使用 Next.js App Router 和 MDX 搭建的个人博客骨架，支持文章页、标签聚合、RSS 与 sitemap。",
  author: "Lwp2333",
  navigation: [
    { href: "/", label: "首页" },
    { href: "/posts", label: "文章" },
    { href: "/plog", label: "Plog" },
    { href: "/tags", label: "标签" },
    { href: "/about", label: "关于" },
  ],
  about: {
    intro:
      "这里记录我的项目拆解、技术笔记、写作实验和长期观察。博客对我来说不是展示页，而是一个持续整理判断和过程的工作台。",
    focus: [
      "项目复盘：把做过的东西拆成可复用的方法。",
      "技术笔记：记录真实踩坑、修复路径和取舍。",
      "写作练习：让零散想法沉淀成结构化表达。",
    ],
  },
};

export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://ikun.js.cn"
  );
}
