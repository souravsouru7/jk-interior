import Home from "../home/Home";
import { pageMeta } from "../lib/pageMeta";
import "../home/home.css";

export const metadata = pageMeta({
  title: "JK Interiors | Interior Designers in Hyderabad, Turnkey Interiors",
  description:
    "Premium turnkey interiors in Hyderabad, planned with clarity and built around how you live. 45 to 60 days from start to keys, with a 10 year material warranty.",
  path: "/",
});

export default function Page() {
  return <Home />;
}
