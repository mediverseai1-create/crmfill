const PATHS: Record<string, string> = {
  fill: "M4 6h16M4 12h11M4 18h7", send: "M4 12l16-8-6 16-3-6-7-2z", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4-6 8-6s7 2 8 6",
  clock: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z", check: "M5 12l4 4L19 7", doc: "M7 3h7l4 4v14H7zM14 3v4h4",
  mic: "M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3", chart: "M5 20V10M12 20V4M19 20v-7",
  chat: "M4 5h16v11H9l-5 4z", bot: "M6 9h12v10H6zM12 5v4M9 13h.01M15 13h.01", star: "M12 3l3 6 6 .9-4.5 4.3 1 6.3-5.5-3-5.5 3 1-6.3L3 9.900l6-.9z",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4", shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z", grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  down: "M6 9l6 6 6-6", right: "M9 6l6 6-6 6", menu: "M4 7h16M4 12h16M4 17h16", close: "M6 6l12 12M18 6L6 18", bell: "M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4", out: "M14 4h6v16h-6M4 12h11M11 8l4 4-4 4",
};
export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name] ?? PATHS.fill} /></svg>;
}
/** The CRMFill mark: a rounded C holding a check, with speed lines. Height is `size`; width follows. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={Math.round((size * 100) / 64)} height={size} viewBox="0 0 100 64" aria-hidden="true">
      <defs><linearGradient id="mk-g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#5a3fd9" /><stop offset="1" stopColor="#8b6cf6" /></linearGradient></defs>
      <path d="M2 22h22M9 33h15" stroke="#7a5cf0" strokeWidth="4.6" strokeLinecap="round" fill="none" />
      <path d="M12 44h12" stroke="#2b1154" strokeWidth="4.6" strokeLinecap="round" fill="none" />
      <path d="M80 11H56a21 21 0 000 42h24" stroke="#2b1154" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M57 31l8 9 22-25" stroke="url(#mk-g)" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
export const Logo = () => <span className="logo"><Mark />CRMFill</span>;
