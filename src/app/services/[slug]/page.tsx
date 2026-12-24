import { Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Faqs from "../../../components/Faqs";
import JsonLd from "../../../components/JsonLd";
import StartProject from "../../../components/StartProject";
import { textLink } from "../../../home/ui";
import { pageMeta } from "../../../lib/pageMeta";
import { faqSchema, serviceSchema } from "../../../lib/schema";
import { SERVICES } from "../../../lib/services";

type Props = { params: { slug: string } };

const find = (slug: string) => SERVICES.find((s) => s.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }));

export function generateMetadata({ params }: Props) {
  const s = find(params.slug);
  return s ? pageMeta({ title: s.title, description: s.description, path: `/services/${s.slug}` }) : {};
}

const wrap = "mx-auto max-w-7xl px-5 sm:px-6";
const heading = "type-title max-w-[12ch] font-display";

export default function ServicePage({ params }: Props) {
  const s = find(params.slug);
  if (!s) notFound();
  return (
    <div className="bg-bone text-ink">
      <JsonLd data={serviceSchema(s)} />
      <JsonLd data={faqSchema(s.faqs)} />
      <header className={`${wrap} pb-20 pt-32 lg:pb-28 lg:pt-40`}>
        <Breadcrumbs crumbs={[["Home", "/"], ["Services", "/services"], [s.name, `/services/${s.slug}`]]} />
        <h1 className="type-title mt-8 max-w-[16ch] font-display lg:text-[84px]">{s.heading}</h1>
        <p className="mt-8 max-w-3xl text-xl leading-[1.6] text-ink md:text-2xl md:leading-[1.5]">{s.answer}</p>
      </header>

      <section className="bg-sand">
        <div className={`${wrap} grid gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28`}>
          <div>
            <h2 className={heading}>What is included</h2>
            <ul className="mt-10 border-b border-clay">
              {s.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 border-t border-clay py-4 text-[17px] font-medium leading-[1.5]">
                  <Check aria-hidden="true" className="mt-1 h-4 w-4 flex-shrink-0 text-walnut" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="self-end">
            <h2 className="text-[32px] leading-[1.1] text-walnut font-display md:text-[42px]">{s.detail.title}</h2>
            <p className="mt-5 max-w-[32em] text-[17px] leading-[1.6] text-soft md:text-[19px]">{s.detail.text}</p>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-20 lg:py-28`}>
        <h2 className={heading}>How it works</h2>
        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {s.steps.map(([title, text], i) => (
            <li key={title} className="border-t border-clay pt-5">
              <p aria-hidden="true" className="text-[17px] font-medium text-walnut">{i + 1}</p>
              <h3 className="mt-3 text-2xl font-display">{title}</h3>
              <p className="mt-3 text-[17px] leading-[1.6] text-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${wrap} grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
        <div>
          <h2 className={heading}>Common questions</h2>
          <Link href="/faq" className={`${textLink} mt-6 inline-block py-2 text-[17px] font-medium`}>See all questions</Link>
        </div>
        <Faqs items={s.faqs} />
      </section>

      <nav aria-label="Other services" className={`${wrap} pt-20 lg:pt-28`}>
        <h2 className="text-2xl font-display">Other services</h2>
        <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
          {SERVICES.filter((o) => o !== s).map((o) => (
            <li key={o.slug}>
              <Link href={`/services/${o.slug}`} className={`${textLink} inline-block py-1.5 text-[17px] font-medium`}>{o.name}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <StartProject title="Tell us about your space." message={`Hello JK Interiors, I would like to know more about: ${s.name}.`} />
    </div>
  );
}
