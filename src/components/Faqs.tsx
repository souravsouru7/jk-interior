import type { Faq } from "../lib/faqs";

/** Questions with their answers always visible, so people and crawlers read the same text. */
export default function Faqs({ items }: { items: readonly Faq[] }) {
  return (
    <dl className="border-b border-clay">
      {items.map((f) => (
        <div key={f.q} className="border-t border-clay py-7">
          <dt className="font-display text-[23px] leading-[1.25] md:text-[27px]">{f.q}</dt>
          <dd className="mt-3 max-w-[38em] text-[17px] leading-[1.6] text-soft">{f.a}</dd>
        </div>
      ))}
    </dl>
  );
}
