import InnerPage from "@/components/InnerPage";
import { OTHER_PAGES } from "@/content/pages";
export const metadata = { title: "About" };
export default function Page() { return <InnerPage page={OTHER_PAGES["about"]} />; }
