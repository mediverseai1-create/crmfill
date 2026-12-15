import Link from "next/link";
import { Icon, Logo } from "./ui";
import { FOOTER } from "@/content/nav";
import { Spacer } from "./blocks";

export default function Footer() {
  return (
    <footer className="footer wrap">
      <Spacer />
      <div className="band"><div className="gutter" /><div className="body fmain">
        <div><Logo /><p className="label" style={{ marginTop: 32, lineHeight: 1.6 }}>Every conversation analyzed.<br />Every record current.</p></div>
        {FOOTER.map((column, i) => (
          <div key={i}>{column.map((g) => (
            <div key={g.title}><span className="label">{g.title}</span><ul>{g.links.map((l) => <li key={l.href + l.title}><Link href={l.href}>{l.title}</Link></li>)}</ul></div>
          ))}</div>
        ))}
      </div><div className="gutter" /></div>
      <div className="band"><div className="gutter" /><div className="body legal">
        <span className="label">© {new Date().getFullYear()} CRMFill. All rights reserved</span>
        <span style={{ display: "flex", gap: 24 }}><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-of-use">Terms of Use</Link></span>
      </div><div className="gutter" /></div>
      <div className="wordmark">
        <div className="gutter"><Icon name="fill" size={24} /></div>
        <svg className="big cell" viewBox="0 0 1040 240" aria-hidden="true"><text x="520" y="232" textAnchor="middle" fontSize="270" fontWeight="600" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="none" stroke="#ededed" strokeWidth="2" fontFamily="var(--sans)">CRMFill</text></svg>
        <div className="gutter"><Icon name="fill" size={24} /></div>
      </div>
    </footer>
  );
}
