import About from "../../components/About";
import { pageMeta } from "../../lib/pageMeta";

export const metadata = pageMeta({
  title: "About JK Interiors | Interior Design Studio in Manikonda, Hyderabad",
  description:
    "JK Interiors is an interior design studio in Manikonda, Hyderabad, founded by Jashwanth and Kushal Bandari. 100+ happy clients and 50+ projects delivered.",
  path: "/about",
});

export default function AboutPage() {
  return <About />;
}
