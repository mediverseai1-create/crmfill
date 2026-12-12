import LeadForm from "@/components/LeadForm";
import { Mock } from "@/components/blocks";
export const metadata = { title: "Book a demo" };
export default function Page() {
  return (
    <div className="wrap">
      <section className="ihero">
        <div className="ihero-copy cell"><h1>Get started with CRMFill. <span className="dim">We will show you on a real call.</span></h1><LeadForm kind="demo" button="Request a demo" /></div>
        <div className="streak"><Mock card={{ title: "In 30 minutes", rows: [["Your fields set up"], ["One call analysed"], ["Your questions answered"]] }} /></div>
      </section>
    </div>
  );
}
