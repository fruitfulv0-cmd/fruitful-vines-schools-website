import type { BlogPostCard } from "@/blog/domain/types";
import BlogCard from "./BlogCard";

interface BlogGridProps {
  posts: BlogPostCard[];
}

export default function BlogGrid({ posts }: BlogGridProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-20 text-muted-light dark:text-muted-dark">
        <p className="text-xl">No posts published yet. Check back soon!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {posts.map((post) => (
        <BlogCard key={post.id} post={post} />
      ))}
    </div>
  );
}
