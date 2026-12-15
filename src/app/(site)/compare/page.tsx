import Link from "next/link";
import TextHero from "@/components/TextHero";
import { Close, Spacer } from "@/components/blocks";
import { COMPARISONS } from "@/content/library";
export const metadata = { title: "Comparisons" };
export default function Page() {
  return (
    <>
      <div className="wrap">
        <TextHero title="Compare CRMFill." muted="Where it leads, and where it does not." />
        <Spacer />
        <div className="gridlist three">{Object.entries(COMPARISONS).map(([slug, c]) => <Link key={slug} href={`/compare/${slug}`}><h4>CRMFill vs {c.title}</h4><p>{c.lede}</p></Link>)}</div>
        <Spacer />
      </div>
      <Close />
    </>
  );
}
