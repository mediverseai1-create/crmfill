import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InnerPage from "@/components/InnerPage";
import { SOLUTION_PAGES } from "@/content/pages";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SOLUTION_PAGES).map((slug) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const page = SOLUTION_PAGES[(await params).slug];
  return { title: page?.eyebrow, description: page?.lede };
}
export default async function Page({ params }: P) {
  const page = SOLUTION_PAGES[(await params).slug];
  if (!page) notFound();
  return <InnerPage page={page} />;
}
