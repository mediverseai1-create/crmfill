export default function TextHero({ title, muted, children }: { title: string; muted: string; children?: React.ReactNode }) {
  return (
    <section className="ihero text cell">
      <div className="ihero-copy"><h1>{title} <span className="dim">{muted}</span></h1>{children}</div>
    </section>
  );
}
