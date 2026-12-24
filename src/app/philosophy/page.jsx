import Philosophy from "../../components/Philosophy";
import { pageMeta } from "../../lib/pageMeta";

export const metadata = pageMeta({
  title: "Our Design Philosophy: Function Before Decoration | JK Interiors",
  description:
    "How JK Interiors designs: people first, function before decoration, durable materials and careful detail, for homes and workplaces in Hyderabad.",
  path: "/philosophy",
});

export default function PhilosophyPage() {
  return <Philosophy />;
}
