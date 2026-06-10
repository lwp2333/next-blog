import { Feed } from "feed";
import { getAllPosts } from "@/lib/posts";
import { getSiteUrl, siteConfig } from "@/lib/site";

export async function GET() {
  const siteUrl = getSiteUrl();
  const posts = await getAllPosts();

  const feed = new Feed({
    title: siteConfig.name,
    description: siteConfig.description,
    id: siteUrl,
    link: siteUrl,
    language: "zh-CN",
    favicon: `${siteUrl}/favicon.ico`,
    copyright: `${new Date().getFullYear()} ${siteConfig.name}`,
  });

  for (const post of posts) {
    feed.addItem({
      id: `${siteUrl}/posts/${post.slug}`,
      link: `${siteUrl}/posts/${post.slug}`,
      title: post.title,
      description: post.description,
      date: new Date(post.date),
    });
  }

  return new Response(feed.rss2(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
