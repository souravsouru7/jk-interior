"use client";

import { usePathname } from "next/navigation";

/** The home page brings its own header, footer and contact bar. */
export default function HideOnHome({ children }) {
  return usePathname() === "/" ? null : children;
}
