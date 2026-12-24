"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogoInline } from "../components/Logo";
import { NAV } from "../lib/nav";
import { primary } from "./ui";

/** Links within the page stay plain, so the scroll story can pick them up. */
function NavLink({ href, current, ...rest }: { href: string; current?: boolean; className: string; onClick?: () => void; children: ReactNode }) {
  const props = { href, "aria-current": current ? ("page" as const) : undefined, ...rest };
  return href.startsWith("#") ? <a {...props} /> : <Link {...props} />;
}

type Props = {
  /** Path of the page being shown, to mark its link. */
  current?: string;
  /** Always on a plain background, for pages that start with a dark photo. */
  plain?: boolean;
  /** Where "Start your project" leads. */
  start?: string;
};

export default function HomeHeader({ current, plain = false, start = "#contact" }: Props) {
  const [scrolled, setSolid] = useState(false);
  const solid = scrolled || plain;
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const button = toggle.current;
    window.__jkLenis?.stop();
    document.body.style.overflow = "hidden";
    sheet.current?.querySelector("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button?.focus();
      }
      if (e.key !== "Tab") return;
      const items = [button!, ...Array.from(sheet.current!.querySelectorAll<HTMLElement>("a"))];
      const i = items.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    wide.addEventListener("change", onWide);
    document.addEventListener("keydown", onKey);
    return () => {
      window.__jkLenis?.start();
      document.body.style.overflow = "";
      wide.removeEventListener("change", onWide);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color] duration-300 ${
        open ? "bg-bone" : solid ? "bg-[rgba(251,248,243,.95)]" : "bg-transparent"
      }`}
    >
      <div className="flex h-[72px] items-center justify-between gap-6 px-6 md:px-[5vw]">
        <Link href="/" className="flex text-ink" onClick={() => setOpen(false)}>
          <LogoInline />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {NAV.map(([label, href]) => (
            <NavLink key={href} href={href} current={href === current} className={`text-[17px] font-medium transition-colors hover:text-walnut ${href === current ? "text-walnut" : "text-ink"}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <NavLink href={start} className={`${primary} !hidden !min-h-[44px] whitespace-nowrap !px-5 lg:!inline-flex`}>
          Start your project
        </NavLink>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
          className="min-h-[44px] min-w-[44px] text-[17px] font-medium text-ink lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <div
        id="menu"
        ref={sheet}
        className={`fixed inset-x-0 bottom-0 top-[72px] flex flex-col justify-between overflow-y-auto bg-bone px-6 pb-10 pt-8 transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Menu" className="flex flex-col">
          {NAV.map(([label, href]) => (
            <NavLink key={href} href={href} current={href === current} onClick={() => setOpen(false)} className={`border-b border-clay-soft py-4 font-display text-[34px] leading-tight ${href === current ? "text-walnut" : "text-ink"}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <NavLink href={start} onClick={() => setOpen(false)} className={`${primary} mt-8 w-full`}>
          Start your project
        </NavLink>
      </div>
    </header>
  );
}
