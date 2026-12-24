import Link from "next/link";
import { COMPANY, MAP_LINK, PHONE } from "../lib/company";
import { NAV } from "../lib/nav";
import { SERVICES } from "../lib/services";
import { whatsapp } from "../home/world";
import { LogoStacked } from "./Logo";

const WHATSAPP = whatsapp("Hello JK Interiors, I would like to talk about my home.");

const link =
  "inline-block py-1.5 text-bone underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors duration-200 hover:decoration-clay focus-visible:outline-clay";
const heading = "mb-3 font-display text-[19px] leading-tight text-clay";
const external = { target: "_blank", rel: "noopener noreferrer" };

export default function Footer({ className = "" }) {
  return (
    <footer className={`bg-ink text-[17px] leading-[1.6] text-bone ${className}`}>
      <div className="px-6 pb-8 pt-16 md:px-[5vw] md:pt-24">
        <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" className="inline-block focus-visible:outline-clay">
              <LogoStacked className="h-auto w-[176px] md:w-[232px]" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <address className="flex flex-col items-start not-italic">
              <a
                href={`tel:${PHONE.tel}`}
                className="font-display text-[clamp(34px,4.6vw,72px)] leading-[1.1] tracking-[-0.5px] transition-colors duration-200 hover:text-clay-soft focus-visible:outline-clay"
              >
                {PHONE.label}
              </a>
              <a
                href={`mailto:${COMPANY.email}`}
                className="mt-3 font-display text-[clamp(19px,2vw,30px)] leading-[1.3] text-clay-soft transition-colors duration-200 hover:text-bone focus-visible:outline-clay"
              >
                {COMPANY.email}
              </a>
            </address>

            <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-12 md:mt-20 md:grid-cols-[1.5fr_1.3fr_1fr]">
              <div className="max-md:col-span-2">
                <h2 className={heading}>Studio</h2>
                <p className="max-w-[17em] py-1.5 text-bone/75">
                  {COMPANY.address}
                </p>
                <a href={MAP_LINK} {...external} className={link}>Get directions</a>
              </div>

              <nav aria-label="Footer">
                <h2 className={heading}>Pages</h2>
                <ul className="md:columns-2 md:gap-8">
                  {NAV.map(([label, href]) => (
                    <li key={href}>
                      <Link href={href} className={link}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div>
                <h2 className={heading}>Message us</h2>
                <ul>
                  <li><a href={WHATSAPP} {...external} className={link}>WhatsApp</a></li>
                  <li><a href={COMPANY.instagram} {...external} className={link}>Instagram</a></li>
                </ul>
              </div>
            </div>

            <nav aria-label="Services" className="mt-12">
              <h2 className={heading}>Services</h2>
              <ul className="gap-8 sm:columns-2">
                {SERVICES.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className={link}>{s.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-1 border-t border-bone/15 pt-6 text-bone/65 md:mt-24 md:flex-row md:justify-between">
          <p>&copy; {new Date().getFullYear()} JK Interiors</p>
          <p>Homes and workplaces across Hyderabad</p>
        </div>
      </div>
    </footer>
  );
}
