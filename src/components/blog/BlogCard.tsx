import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import type { BlogPostCard } from "@/blog/domain/types";
import { shouldBypassImageOptimization } from "./imageHosts";

interface BlogCardProps {
  post: BlogPostCard;
}

export default function BlogCard({ post }: BlogCardProps) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group bg-white dark:bg-surface-dark rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-700 transition-all duration-300 flex flex-col"
    >
      {/* Cover image */}
      <div className="relative h-48 w-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
        {post.thumbnailUrl ? (
          <Image
            src={post.thumbnailUrl}
            alt={post.title}
            fill
            className={`${post.thumbnailSource === "explicit" ? "object-cover group-hover:scale-105" : "object-contain p-2"} transition-transform duration-500`}
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized={shouldBypassImageOptimization(post.thumbnailUrl)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary/10">
            <span className="text-5xl font-display font-bold text-primary/30">FV</span>
          </div>
        )}
        {/* Tags overlay */}
        {post.tags.length > 0 && (
          <div className="absolute top-3 left-3 flex flex-wrap gap-1">
            {post.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="bg-primary text-white text-xs font-medium px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="font-display font-bold text-lg text-navy dark:text-white mb-2 group-hover:text-primary transition-colors line-clamp-2">
          {post.title}
        </h3>
        <p className="text-sm text-muted-light dark:text-muted-dark line-clamp-3 flex-grow">
          {post.excerpt}
        </p>

        <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
          <span>{post.author}</span>
          {post.publishedAt && (
            <span>{format(new Date(post.publishedAt), "MMM d, yyyy")}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
