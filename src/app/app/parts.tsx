"use client";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { createApiKey } from "./actions";

async function post(url: string, body: object) {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({ error: "The server did not respond properly." }));
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

export function RunButton({ url, body, label, busy = "Working..." }: { url: string; body: object; label: string; busy?: string }) {
  const [state, set] = useState<{ pending?: boolean; error?: string }>({});
  const router = useRouter();
  return (
    <div>
      <button className="btn small" disabled={state.pending} onClick={async () => {
        set({ pending: true });
        try { await post(url, body); set({}); } catch (e) { set({ error: (e as Error).message }); }
        router.refresh();
      }}>{state.pending ? busy : label}</button>
      {state.error && <p className="note bad" role="alert" style={{ marginTop: 8 }}>{state.error}</p>}
    </div>
  );
}

export function AskBox() {
  const [state, set] = useState<{ pending?: boolean; error?: string }>({});
  const router = useRouter();
  return (
    <form className="panel" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget, question = new FormData(form).get("q");
      set({ pending: true });
      try { await post("/api/ask", { question }); form.reset(); set({}); router.refresh(); } catch (x) { set({ error: (x as Error).message }); }
    }}>
      <label className="field">Question<textarea name="q" rows={3} required minLength={3} maxLength={1000} placeholder="Which deals have no agreed next step?" /></label>
      {state.error && <p className="note bad" role="alert">{state.error}</p>}
      <button className="btn" disabled={state.pending}>{state.pending ? "Reading your records..." : "Ask (1 credit)"}</button>
    </form>
  );
}

const MAX = 15 * 1024 * 1024;
export function NewConversation({ orgId, userId, deals }: { orgId: string; userId: string; deals: { id: string; name: string }[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<"paste" | "upload" | "record">("paste");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [recording, setRecording] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);

  async function record() {
    setError(""); setBlob(null);
    const streams: MediaStream[] = [];
    const release = () => streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      streams.push(mic);
      let source = mic;
      let audio: AudioContext | undefined;
      // Tab audio is optional: without it the microphone alone is recorded.
      const tab = await navigator.mediaDevices.getDisplayMedia?.({ video: true, audio: true }).catch(() => null);
      if (tab) {
        streams.push(tab);
        if (tab.getAudioTracks().length) {
          audio = new AudioContext();
          const out = audio.createMediaStreamDestination();
          for (const s of [mic, tab]) audio.createMediaStreamSource(s).connect(out);
          source = out.stream;
        }
      }
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(source, { audioBitsPerSecond: 40000 });
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => { release(); audio?.close(); setRecording(false); setBlob(new Blob(chunks, { type: rec.mimeType })); };
      stop.current = () => rec.state !== "inactive" && rec.stop();
      rec.start(1000);
      setRecording(true);
    } catch {
      release();
      setError("The browser did not allow recording. Check microphone permission.");
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const db = supabaseBrowser();
    setError("");
    try {
      let audio_path: string | null = null;
      const file = mode === "upload" ? (f.get("file") as File) : null;
      const audio = mode === "record" ? blob : file;
      const transcript = mode === "paste" ? String(f.get("transcript")).trim() : "";
      if (mode === "paste" && transcript.length < 40) throw new Error("Paste at least a few sentences.");
      if (mode !== "paste") {
        if (!audio?.size) throw new Error(mode === "record" ? "Record something first." : "Choose a file.");
        if (audio.size > MAX) throw new Error("The file is larger than 15 MB.");
        const ext = file ? file.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : audio.type.includes("mp4") ? "mp4" : "webm";
        audio_path = `${orgId}/${crypto.randomUUID()}.${ext}`;
        setStatus("Uploading...");
        const { error } = await db.storage.from("recordings").upload(audio_path, audio, { contentType: audio.type || undefined });
        if (error) throw new Error("Upload failed: " + error.message);
      }
      setStatus("Saving...");
      const { data, error } = await db.from("conversations").insert({
        org_id: orgId, created_by: userId, deal_id: f.get("deal") || null, title: f.get("title"), kind: f.get("kind"), transcript, audio_path,
        occurred_at: new Date(String(f.get("date")) || Date.now()).toISOString(),
      }).select("id").single();
      if (error) throw new Error("Could not save the conversation.");
      setStatus("Analysing. This can take a minute...");
      await post("/api/analyze", { id: data.id }).catch(() => {}); // the detail page shows any failure and offers a retry
      router.push(`/app/conversations/${data.id}`);
    } catch (x) {
      setStatus(""); setError((x as Error).message);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <div className="row">
        <label className="field">Title<input name="title" required maxLength={200} /></label>
        <label className="field">Type<select name="kind"><option value="call">Call</option><option value="meeting">Meeting</option><option value="email">Email</option><option value="note">Note</option></select></label>
        <label className="field">Date<input name="date" type="date" /></label>
        <label className="field">Deal<select name="deal"><option value="">No deal yet</option>{deals.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
      </div>
      <div className="row" role="tablist">{(["paste", "upload", "record"] as const).map((m) => <button type="button" key={m} role="tab" aria-selected={mode === m} className={`btn small ${mode === m ? "" : "line"}`} onClick={() => { stop.current(); setMode(m); }}>{m === "paste" ? "Paste text" : m === "upload" ? "Upload audio" : "Record"}</button>)}</div>
      {mode === "paste" && <label className="field">Transcript, email or notes<textarea name="transcript" rows={10} maxLength={200000} /></label>}
      {mode === "upload" && <label className="field">Audio or video file, up to 15 MB<input name="file" type="file" accept="audio/*,video/mp4,video/webm" /></label>}
      {mode === "record" && (
        <>
          <label className="row" style={{ alignItems: "center", fontSize: 14 }}><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />Everyone on the call has been told it is being recorded and has agreed.</label>
          <div className="row" style={{ alignItems: "center" }}>
            {recording ? <button type="button" className="btn small" onClick={() => stop.current()}>Stop recording</button> : <button type="button" className="btn small" disabled={!consent} onClick={record}>Start recording</button>}
            <span className="dim">{recording ? "Recording..." : blob ? `Ready: ${(blob.size / 1048576).toFixed(1)} MB` : "Share the meeting tab with audio to capture the other side."}</span>
          </div>
        </>
      )}
      {error && <p className="note bad" role="alert">{error}</p>}
      <button className="btn" disabled={Boolean(status) || recording}>{status || "Save and analyse (1 credit)"}</button>
    </form>
  );
}

export function ApiKeyForm() {
  const [state, action, pending] = useActionState(createApiKey, null);
  return (
    <>
      <form action={action} className="row"><label className="field">Key name<input name="name" maxLength={60} placeholder="Claude on my laptop" /></label><button className="btn small" disabled={pending}>Create key</button></form>
      {state?.key && <p className="note pre">Copy this now. It will not be shown again:{"\n"}<b>{state.key}</b></p>}
      {state?.error && <p className="note bad">{state.error}</p>}
    </>
  );
}
