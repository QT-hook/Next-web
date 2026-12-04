import { BlogList } from "@/components/blog/blog-list"
import { getBlogPosts } from "@/lib/blog-posts"

export const metadata = { title: "博客" }
export const dynamic = "force-dynamic"

export default async function BlogPage() {
  return <BlogList posts={(await getBlogPosts()).map(({ meta }) => meta)} />
}
