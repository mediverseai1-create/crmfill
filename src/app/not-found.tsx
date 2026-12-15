import Link from "next/link";
import { Logo } from "@/components/ui";
export default function NotFound() {
  return <div style={{ minHeight: "100vh", display: "grid", placeContent: "center", gap: 20, justifyItems: "center", textAlign: "center", padding: 24 }}><Link href="/"><Logo /></Link><h2>Page not found.</h2><Link className="tlink" href="/">Return to the homepage</Link></div>;
}
