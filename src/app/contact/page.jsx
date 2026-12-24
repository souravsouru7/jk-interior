import Contact from "../../components/Contact";
import { pageMeta } from "../../lib/pageMeta";

export const metadata = pageMeta({
  title: "Contact JK Interiors | Interior Designers in Manikonda, Hyderabad",
  description:
    "Call or WhatsApp JK Interiors on +91 90630 96060 for a free interior design consultation. Studio: MB Constructions, Alkapuri Township, Manikonda, Hyderabad.",
  path: "/contact",
});

export default function ContactPage() {
  return <Contact />;
}
