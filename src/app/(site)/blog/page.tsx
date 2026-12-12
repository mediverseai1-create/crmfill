import { Index } from "@/components/Library";
import { BLOG } from "@/content/library";
export const metadata = { title: "Blog." };
export default function Page() { return <Index base="/blog" items={BLOG} title="Blog." muted="Notes on selling and clean data." />; }
