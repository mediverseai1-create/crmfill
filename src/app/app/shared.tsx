export const day = (s: string | null) => (s ? new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
export const Health = ({ n }: { n: number }) => <span className={`tag ${n >= 70 ? "good" : n < 50 ? "bad" : ""}`}>{n}</span>;
export const Empty = ({ children }: { children: React.ReactNode }) => <p className="empty">{children}</p>;
