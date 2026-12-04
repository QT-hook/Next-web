import { getBlogPosts } from "@/lib/blog-posts"
import { blogHref } from "@/lib/blog-types"

export const dynamic = "force-dynamic"

export async function GET() {
  const posts = await getBlogPosts()
  return Response.json(
    posts.map(({ meta }) => ({
      href: blogHref(meta.slug),
      label: meta.title,
      keywords: [meta.category, ...meta.tags].join(" "),
    })),
    { headers: { "Cache-Control": "no-store" } }
  )
}
