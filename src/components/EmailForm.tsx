"use client";
import { useRouter } from "next/navigation";
import { Icon } from "./ui";

// The address is handed to the booking form through sessionStorage, never the URL.
export default function EmailForm({ label = "Book a demo" }: { label?: string }) {
  const router = useRouter();
  return (
    <form className="emailform" onSubmit={(e) => { e.preventDefault(); sessionStorage.setItem("lead-email", String(new FormData(e.currentTarget).get("email"))); router.push("/book"); }}>
      <input name="email" type="email" required placeholder="What's your work email?" aria-label="Work email" />
      <button className="cta" type="submit">{label}<i><Icon name="fill" size={16} /></i></button>
    </form>
  );
}
