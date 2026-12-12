import { Index } from "@/components/Library";
import { DOCS } from "@/content/library";
export const metadata = { title: "Documentation." };
export default function Page() { return <Index base="/docs" items={DOCS} title="Documentation." muted="How each part works." />; }
