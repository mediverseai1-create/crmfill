"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, Logo } from "./ui";
import { PRODUCT, PRODUCT_EXTRA, RESOURCES, SOLUTIONS, type NavLink } from "@/content/nav";

const Item = ({ l }: { l: NavLink }) => (
  <li><Link href={l.href}>{l.icon && <span className={`ico ${l.sub ? "" : "sm"}`}><Icon name={l.icon} /></span>}<span>{l.title}{l.sub && <small>{l.sub}</small>}</span></Link></li>
);

export default function Header() {
  const [open, setOpen] = useState("");
  const [mobile, setMobile] = useState(false);
  const [sub, setSub] = useState("");
  const path = usePathname();
  useEffect(() => { setOpen(""); setMobile(false); setSub(""); }, [path]);
  useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; }, [mobile]);

  const drop = (name: string, panel: React.ReactNode) => (
    <div className={`nav-item ${open === name ? "open" : ""}`} onMouseEnter={() => setOpen(name)} onMouseLeave={() => setOpen("")} onKeyDown={(e) => e.key === "Escape" && setOpen("")}>
      <button aria-expanded={open === name} onClick={() => setOpen(open === name ? "" : name)}>{name}<Icon name="down" size={12} /></button>
      <div className="menu">{panel}</div>
    </div>
  );
  const groups: Record<string, NavLink[]> = { Product: [...PRODUCT, ...PRODUCT_EXTRA], Solutions: SOLUTIONS, Resources: RESOURCES };

  return (
    <header className="header">
      <div className="wrap">
        <div className="bar">
          <Link href="/" aria-label="CRMFill home"><Logo /></Link>
          <nav className="nav" aria-label="Main">
            {drop("Product", <><div><p className="label">Product</p><ul className="two">{PRODUCT.map((l) => <Item key={l.href} l={l} />)}</ul></div><div><p className="label">Platform</p><ul>{PRODUCT_EXTRA.map((l) => <Item key={l.href} l={l} />)}</ul></div></>)}
            {drop("Solutions", <div><p className="label">Solutions</p><ul>{SOLUTIONS.map((l) => <Item key={l.href} l={l} />)}</ul></div>)}
            <div className="nav-item"><Link href="/customers">Customers</Link></div>
            {drop("Resources", <div><p className="label">Resources</p><ul className="two">{RESOURCES.map((l) => <Item key={l.href} l={l} />)}</ul></div>)}
          </nav>
          <div className="side"><Link href="/login">Sign in</Link><Link className="btn" href="/signup">Sign up</Link></div>
          <button className="burger" aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} onClick={() => { setMobile(!mobile); setSub(""); }}><Icon name={mobile ? "close" : "menu"} size={24} /></button>
        </div>
      </div>
      {mobile && (
        <nav className="mobile" aria-label="Mobile">
          {sub ? (
            <><button onClick={() => setSub("")}><span style={{ display: "inline-flex", transform: "rotate(180deg)" }}><Icon name="right" /></span>{sub}</button><ul>{groups[sub].map((l) => <li key={l.href}><Link href={l.href}>{l.title}</Link></li>)}</ul></>
          ) : (
            <>
              {["Product", "Solutions"].map((g) => <button key={g} onClick={() => setSub(g)}>{g}<Icon name="right" /></button>)}
              <Link className="row" href="/customers">Customers</Link>
              <button onClick={() => setSub("Resources")}>Resources<Icon name="right" /></button>
              <div className="bottom"><Link href="/login">Sign in</Link><Link className="btn" href="/signup">Sign up</Link></div>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
