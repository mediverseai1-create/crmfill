"use client";
import Link from "next/link";
import { useState } from "react";
import { INTEGRATIONS } from "@/content/library";

export default function List() {
  const [q, setQ] = useState("");
  const items = Object.entries(INTEGRATIONS).filter(([, i]) => `${i.name} ${i.kind}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="searchbar cell"><input className="input" style={{ maxWidth: 320 }} placeholder="Search for an integration..." aria-label="Search integrations" value={q} onChange={(e) => setQ(e.target.value)} /><span className="dim">{items.length} integrations</span></div>
      <div className="gridlist">{items.map(([slug, i]) => <Link key={slug} href={`/integrations/${slug}`}><h4>{i.name}</h4><p className="label">{i.kind}</p><p>{i.summary}</p></Link>)}</div>
    </>
  );
}
