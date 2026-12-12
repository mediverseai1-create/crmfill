import type { Metadata } from "next";
import "@fontsource/overused-grotesk/400.css";
import "@fontsource/overused-grotesk/500.css";
import "@fontsource/overused-grotesk/600.css";
import "@fontsource/departure-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CRMFill | Your CRM, filled from your calls", template: "%s | CRMFill" },
  description: "CRMFill turns calls, meetings and emails into CRM field updates, follow-up drafts and deal health you approve.",
  icons: { icon: "/icon.svg" },
};
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
