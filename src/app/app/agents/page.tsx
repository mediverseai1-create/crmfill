import { getContext } from "@/lib/session";
import { addAgent, remove } from "../actions";
import { RunButton } from "../parts";
import { Empty, day } from "../shared";

export default async function Page() {
  const { db, orgId, org } = await getContext();
  const [{ data: agents }, { data: runs }] = await Promise.all([
    db.from("agents").select("*").eq("org_id", orgId).order("created_at"),
    db.from("agent_runs").select("*, agents(name)").eq("org_id", orgId).order("created_at", { ascending: false }).limit(20),
  ]);
  return (
    <>
      <h1>Agents</h1>
      <div className="two-col">
        <form action={addAgent} className="panel"><h2>New agent</h2>
          <label className="field">Name<input name="name" required maxLength={80} placeholder="Deal risk watcher" /></label>
          <label className="field">Instructions<textarea name="instructions" required minLength={10} maxLength={4000} rows={5} placeholder="List deals where no budget owner has been named, with the line that suggests it." /></label>
          <label className="row" style={{ alignItems: "center", fontSize: 14 }}><input type="checkbox" name="send" />Post results to the workspace webhook{org.webhook_url ? "" : " (set one under Integrations)"}</label>
          <button className="btn">Create agent</button>
        </form>
        {agents?.map((a) => (
          <section className="panel" key={a.id}><h2>{a.name}</h2><p className="dim pre">{a.instructions}</p>
            <RunButton url="/api/agents" body={{ id: a.id }} label="Run (1 credit)" busy="Running..." />
            <form action={remove}><input type="hidden" name="table" value="agents" /><input type="hidden" name="id" value={a.id} /><button className="btn line small">Delete</button></form>
          </section>
        ))}
      </div>
      <section className="panel"><h2>Run history</h2>
        {!runs?.length && <Empty>No runs yet.</Empty>}
        {runs?.map((r) => <details key={r.id}><summary>{(r.agents as unknown as { name: string }).name} · {day(r.created_at)} {r.delivered && <span className="tag good">delivered</span>}</summary><p className="pre" style={{ marginTop: 8 }}>{r.output}</p></details>)}
      </section>
    </>
  );
}
