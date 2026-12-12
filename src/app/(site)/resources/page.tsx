import { Index } from "@/components/Library";
import { PLAYBOOKS } from "@/content/library";
export const metadata = { title: "Playbooks and prompts." };
export default function Page() { return <Index base="/resources" items={PLAYBOOKS} title="Playbooks and prompts." muted="Copy, adapt, run." />; }
