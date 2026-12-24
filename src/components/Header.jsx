"use client";

import { usePathname } from "next/navigation";
import HomeHeader from "../home/HomeHeader";

/** The home page header, for all the other pages. */
export default function Header() {
  return <HomeHeader current={usePathname()} plain start="/#contact" />;
}
