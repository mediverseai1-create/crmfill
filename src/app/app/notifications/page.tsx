import Link from "next/link";
import { getContext } from "@/lib/session";
import { markRead } from "../actions";
import { Empty, day } from "../shared";

export default async function Page() {
  const { db, orgId } = await getContext();
  const { data } = await db.from("notifications").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(50);
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}><h1>Notifications</h1><form action={markRead}><button className="btn line small">Mark all read</button></form></div>
      <section className="panel">{data?.length ? <table><tbody>{data.map((n) => <tr key={n.id}><td><Link href={n.href.startsWith("/app") ? n.href : "/app"}>{n.title}</Link> {!n.read && <span className="tag">new</span>}</td><td>{day(n.created_at)}</td></tr>)}</tbody></table> : <Empty>Nothing new.</Empty>}</section>
    </>
  );
}
