import { notFound } from "next/navigation";
import { Post } from "@/components/Library";
import { BLOG } from "@/content/library";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(BLOG).map((slug) => ({ slug }));
export async function generateMetadata({ params }: P) { const a = BLOG[(await params).slug]; return { title: a?.title, description: a?.summary }; }
export default async function Page({ params }: P) {
  const a = BLOG[(await params).slug];
  if (!a) notFound();
  return <Post a={a} back="/blog" />;
}
