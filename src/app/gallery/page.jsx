import Gallery from "../../components/Gallery";
import { pageMeta } from "../../lib/pageMeta";

export const metadata = pageMeta({
  title: "Interior Design Gallery: Homes, Kitchens, Offices | JK Interiors",
  description:
    "Browse design directions by room type: living rooms, bedrooms, modular kitchens, offices, wardrobes and styling that JK Interiors can adapt to your space.",
  path: "/gallery",
});

export default function GalleryPage() {
  return <Gallery />;
}
