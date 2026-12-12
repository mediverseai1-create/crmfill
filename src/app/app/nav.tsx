"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, Mark } from "@/components/ui";

const LINKS = [["", "Dashboard", "grid"], ["/conversations", "Conversations", "mic"], ["/deals", "Deals", "fill"], ["/follow-ups", "Follow-ups", "send"], ["/scorecards", "Scorecards", "check"], ["/agents", "Agents", "bot"], ["/ask", "Ask", "chat"], ["/forecast", "Forecast", "chart"], ["/reports", "Reports", "doc"], ["/integrations", "Integrations", "plug"], ["/notifications", "Notifications", "bell"], ["/settings", "Settings", "user"], ["/billing", "Billing", "star"]];

export default function Sidebar() {
  const path = usePathname();
  return (
    <nav className="sidebar" aria-label="Application">
      <Link href="/app" aria-label="Dashboard"><Mark /></Link>
      {LINKS.map(([href, label, icon]) => {
        const to = `/app${href}`, on = href ? path.startsWith(to) : path === "/app";
        return <Link key={label} className="link" href={to} aria-current={on ? "page" : undefined}><Icon name={icon} />{label}</Link>;
      })}
    </nav>
  );
}
