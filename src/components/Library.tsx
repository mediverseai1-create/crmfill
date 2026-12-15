import Link from "next/link";
import type { Article } from "@/content/library";
import TextHero from "./TextHero";
import { Icon } from "./ui";
import { Close, Spacer } from "./blocks";

export function Index({ base, items, title, muted }: { base: string; items: Record<string, Article>; title: string; muted: string }) {
  return (
    <>
      <div className="wrap">
        <TextHero title={title} muted={muted} />
        <Spacer />
        <div className="gridlist three">{Object.entries(items).map(([slug, a]) => <Link key={slug} href={`${base}/${slug}`}><h4>{a.title}</h4><p>{a.summary}</p></Link>)}</div>
        <Spacer />
      </div>
      <Close />
    </>
  );
}
export function Post({ a, back }: { a: Article; back: string }) {
  return (
    <>
      <div className="wrap">
        <TextHero title={a.title} muted=""><p>{a.summary}</p><Link href={back} className="tlink">Back to all<Icon name="right" size={14} /></Link></TextHero>
        <article className="prose">{a.body.map(([h, p], i) => <section key={i}><h2>{h}</h2><p>{p}</p></section>)}</article>
      </div>
      <Close />
    </>
  );
}
