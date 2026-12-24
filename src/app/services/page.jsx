import Services from "../../components/Services";
import { pageMeta } from "../../lib/pageMeta";

export const metadata = pageMeta({
  title: "Interior Design Services in Hyderabad | JK Interiors",
  description:
    "Residential and commercial interiors, modular kitchens, custom furniture, turnkey projects and 3D design in Hyderabad. See everything JK Interiors offers.",
  path: "/services",
});

export default function ServicesPage() {
  return <Services />;
}
