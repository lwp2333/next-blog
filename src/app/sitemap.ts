import type { MetadataRoute } from "next";
import { getAllPosts, getAllTags } from "@/lib/posts";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [posts, tags] = await Promise.all([getAllPosts(), getAllTags()]);

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
    },
    {
      url: `${siteUrl}/posts`,
      lastModified: new Date(),
    },
    {
      url: `${siteUrl}/plog`,
      lastModified: new Date(),
    },
    {
      url: `${siteUrl}/tags`,
      lastModified: new Date(),
    },
    {
      url: `${siteUrl}/rss.xml`,
      lastModified: new Date(),
    },
    ...posts.map((post) => ({
      url: `${siteUrl}/posts/${post.slug}`,
      lastModified: new Date(post.date),
    })),
    ...tags.map((tag) => ({
      url: `${siteUrl}/tags/${tag.slug}`,
      lastModified: new Date(),
    })),
  ];
}
