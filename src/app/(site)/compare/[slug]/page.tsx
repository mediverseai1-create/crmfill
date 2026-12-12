import { notFound } from "next/navigation";
import EmailForm from "@/components/EmailForm";
import { Band, Close, Mock, Spacer, Strip } from "@/components/blocks";
import { Logo } from "@/components/ui";
import { COMPARISONS } from "@/content/library";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(COMPARISONS).map((slug) => ({ slug }));
export async function generateMetadata({ params }: P) { return { title: `CRMFill vs ${COMPARISONS[(await params).slug]?.title}` }; }
export default async function Page({ params }: P) {
  const c = COMPARISONS[(await params).slug];
  if (!c) notFound();
  return (
    <>
      <div className="wrap">
        <section className="ihero">
          <div className="ihero-copy cell"><span className="eyebrow">Comparison</span><h1>CRMFill vs {c.title}. <span className="dim">{c.lede}</span></h1><EmailForm /></div>
          <div className="streak"><div style={{ display: "flex", justifyContent: "center", boxShadow: "none", gap: 1 }}><div className="wcard" style={{ padding: 28 }}><Logo /></div><div className="wcard" style={{ padding: 32, display: "grid", placeItems: "center", fontSize: 20 }}>{c.other}</div></div></div>
        </section>
        <Strip />
        <Spacer />
        <Band className="table">
          <div className="trow label"><span>Area</span><span>CRMFill</span><span>{c.other}</span></div>
          {c.rows.map(([a, x, y]) => <div className="trow" key={a}><span>{a}</span><span>{x}</span><span>{y}</span></div>)}
        </Band>
        <Spacer />
        <Band className="statement">General descriptions of a category, not claims about any particular vendor.<small>Check the product you are considering.</small></Band>
        <Band><section className="frow"><div className="txt"><h3>See it on your own call.</h3><p className="dim">Paste one transcript and judge the output yourself.</p></div><div className="streak"><Mock card={{ title: "Your call", rows: [["Fields suggested"], ["Follow-up drafted"], ["Scorecard filled"]] }} /></div></section></Band>
        <Spacer />
      </div>
      <Close />
    </>
  );
}
