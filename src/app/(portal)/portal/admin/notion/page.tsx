import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { getPublishedPosts } from "@/lib/notion/queries";
import { validateNotionBlogProperties } from "@/lib/notion/validate";
import { prisma } from "@/lib/prisma";

function buildRedirect(params: { ok?: string; error?: string }) {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  const text = query.toString();
  return `/portal/admin/notion${text ? `?${text}` : ""}`;
}

async function syncNotionAction() {
  "use server";
  await requireAuth(["admin", "super_admin"]);
  try {
    const posts = await getPublishedPosts();
    await prisma.$transaction(
      posts.map((post) =>
        prisma.blogPostCache.upsert({
          where: { notionPageId: post.id },
          update: {
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            coverUrl: post.coverUrl,
            tags: post.tags,
            author: post.author,
            publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
            lastSyncedAt: new Date(),
          },
          create: {
            notionPageId: post.id,
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            coverUrl: post.coverUrl,
            tags: post.tags,
            author: post.author,
            publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
          },
        })
      )
    );

    revalidatePath("/blog");
    revalidatePath("/portal/admin/notion");
    redirect(buildRedirect({ ok: `Synced ${posts.length} published posts.` }));
  } catch (error) {
    console.error("[admin/notion] sync failed", error);
    redirect(buildRedirect({ error: "Notion sync failed." }));
  }
}

interface Props {
  searchParams: Promise<{
    ok?: string;
    error?: string;
  }>;
}

export default async function AdminNotionPage({ searchParams }: Props) {
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = await searchParams;
  const validation = await validateNotionBlogProperties().catch((error) => ({
    ok: false,
    errors: [error instanceof Error ? error.message : "Validation failed"],
    details: [] as Array<{ property: string; status: string; message: string }>,
  }));

  const cacheRows = await prisma.blogPostCache.count();

  return (
    <RoleShell role={session.user.role} title="Notion CMS Health">
      {filters.ok && (
        <p className="rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/20 dark:text-emerald-300">
          {filters.ok}
        </p>
      )}
      {filters.error && (
        <p className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/20 dark:text-rose-300">
          {filters.error}
        </p>
      )}

      <div className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <p className="text-sm text-muted-light dark:text-gray-300">Database contract validation</p>
        <p className="mt-1 font-semibold text-navy dark:text-white">
          Status: {validation.ok ? "Valid" : "Invalid"}
        </p>
        <p className="text-xs text-gray-500">Cached posts: {cacheRows}</p>
      </div>

      <div className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Property Checks</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {validation.details.map((detail) => (
            <li key={`${detail.property}-${detail.status}`} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              <p className="font-medium text-navy dark:text-white">
                {detail.property} · {detail.status}
              </p>
              <p className="text-xs text-gray-500">{detail.message}</p>
            </li>
          ))}
          {validation.details.length === 0 && validation.errors.map((error) => (
            <li key={error} className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </li>
          ))}
        </ul>
      </div>

      <form action={syncNotionAction} className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <p className="text-sm text-muted-light dark:text-gray-300">
          Force sync published posts from Notion to local cache.
        </p>
        <button className="brand-btn-primary mt-3">Sync Notion Posts</button>
      </form>
    </RoleShell>
  );
}
