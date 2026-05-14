import { notFound } from "next/navigation";
import Image from "next/image";
import { format } from "date-fns";
import { blogService } from "@/blog/service/blogService";
import NotionRenderer from "@/components/blog/NotionRenderer";
import type { Metadata } from "next";
import { shouldBypassImageOptimization } from "@/components/blog/imageHosts";
import { buildPageMetadata, OG_FALLBACK_IMAGE, SITE_DESCRIPTION, SITE_LOCALE, SITE_NAME } from "@/lib/seo/site";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await blogService.getPostBySlug(slug).catch(() => null);
  if (!post) return { title: "Not Found" };
  const description = post.excerpt || SITE_DESCRIPTION;
  const image = post.thumbnailSource && post.thumbnailSource !== "default" && post.thumbnailUrl
    ? post.thumbnailUrl
    : OG_FALLBACK_IMAGE;

  return {
    ...buildPageMetadata({
      title: `${post.title} | Fruitful Vines Schools`,
      description,
      path: `/blog/${post.slug}`,
      image,
      type: "article",
    }),
    openGraph: {
      title: `${post.title} | Fruitful Vines Schools`,
      description,
      url: `/blog/${post.slug}`,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type: "article",
      images: [{ url: image }],
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.modifiedAt || post.publishedAt || undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} | Fruitful Vines Schools`,
      description,
      images: [image],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await blogService.getPostBySlug(slug).catch(() => null);
  if (!post) notFound();

  const blocks = post.contentBlocks || [];

  return (
    <article className="container mx-auto max-w-4xl px-4 py-16">
      {/* Cover */}
      {post.thumbnailUrl && (
        <div className="relative w-full h-64 md:h-96 rounded-2xl overflow-hidden mb-10 bg-white">
          <Image
            src={post.thumbnailUrl}
            alt={post.title}
            fill
            className="object-cover"
            priority
            unoptimized={shouldBypassImageOptimization(post.thumbnailUrl)}
          />
        </div>
      )}

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h1 className="text-3xl md:text-5xl font-display font-bold text-navy dark:text-white mb-4 leading-tight">
        {post.title}
      </h1>

      {/* Meta */}
      <div className="flex items-center gap-4 text-sm text-muted-light dark:text-muted-dark mb-10 pb-6 border-b border-gray-200 dark:border-gray-700">
        <span>{post.author}</span>
        {post.publishedAt && (
          <span>{format(new Date(post.publishedAt), "MMMM d, yyyy")}</span>
        )}
      </div>

      {/* Content */}
      <NotionRenderer
        blocks={blocks}
        pageTitle={post.title}
      />
    </article>
  );
}
