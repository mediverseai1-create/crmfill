import type { Metadata } from "next";
import "@fontsource/overused-grotesk/400.css";
import "@fontsource/overused-grotesk/500.css";
import "@fontsource/overused-grotesk/600.css";
import "@fontsource/departure-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CRMFill | AI that turns every conversation into pipeline", template: "%s | CRMFill" },
  description: "CRMFill is the AI revenue platform that analyzes every sales conversation, fills your CRM with evidence-backed fields, scores deal risk and drafts the next move.",
  icons: { icon: "/icon.svg" },
};
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
