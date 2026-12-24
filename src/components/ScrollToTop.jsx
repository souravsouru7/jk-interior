"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    // a link such as /#contact picks its own place on the page
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollToTop; 
