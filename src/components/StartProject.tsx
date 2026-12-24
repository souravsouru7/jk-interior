import Link from "next/link";
import { PHONE } from "../lib/company";
import { primary, secondary } from "../home/ui";
import { whatsapp } from "../home/world";

/** Closing call to action of the service and FAQ pages. */
export default function StartProject({ title, message }: { title: string; message: string }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:py-28">
      <div className="grid gap-8 border-y border-clay-soft py-12 lg:grid-cols-[1fr_auto] lg:items-end">
        <h2 className="type-title max-w-3xl font-display">{title}</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/contact" className={primary}>Start your project</Link>
          <a href={whatsapp(message)} target="_blank" rel="noopener noreferrer" className={secondary}>WhatsApp</a>
          <a href={`tel:${PHONE.tel}`} className={secondary}>{PHONE.label}</a>
        </div>
      </div>
    </section>
  );
}
