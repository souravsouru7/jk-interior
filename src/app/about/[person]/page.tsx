import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import StartProject from "../../../components/StartProject";
import { textLink } from "../../../home/ui";
import { COMPANY } from "../../../lib/company";
import { pageMeta } from "../../../lib/pageMeta";
import { PEOPLE } from "../../../lib/people";
import { personSchema } from "../../../lib/schema";

type Props = { params: { person: string } };

const find = (slug: string) => PEOPLE.find((p) => p.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => PEOPLE.map(({ slug }) => ({ person: slug }));

export function generateMetadata({ params }: Props) {
  const p = find(params.person);
  return p ? pageMeta({ title: `${p.name}, ${p.role} of ${COMPANY.name}, ${COMPANY.city}`, description: p.description, path: `/about/${p.slug}` }) : {};
}

const wrap = "mx-auto max-w-7xl px-5 sm:px-6";

export default function PersonPage({ params }: Props) {
  const p = find(params.person);
  if (!p) notFound();
  const facts = [
    ["Role", `${p.role}, ${COMPANY.name}`],
    ["Experience", p.experience],
    ["Qualification", p.qualification],
    ["Based in", `${COMPANY.city}, ${COMPANY.region}`],
  ];
  return (
    <div className="bg-bone text-ink">
      <JsonLd data={personSchema(p)} />
      <header className={`${wrap} pb-20 pt-32 lg:pb-28 lg:pt-40`}>
        <Breadcrumbs crumbs={[["Home", "/"], ["About", "/about"], [p.name, `/about/${p.slug}`]]} />
        <h1 className="type-hero mt-8 font-display">{p.name}</h1>
        <p className="mt-4 text-xl font-medium text-walnut md:text-2xl">{p.role} of {COMPANY.name}</p>
        <p className="mt-8 max-w-3xl text-xl leading-[1.6] md:text-2xl md:leading-[1.5]">{p.answer}</p>
        <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="border-t border-clay pt-4">
              <dt className="text-[17px] text-soft">{label}</dt>
              <dd className="mt-1 text-[17px] font-medium leading-[1.4]">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="bg-sand">
        <div className={`${wrap} py-20 lg:py-28`}>
          <h2 className="type-title max-w-[14ch] font-display">What {p.name.split(" ")[0]} leads</h2>
          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {p.focus.map(([title, text]) => (
              <li key={title} className="border-t border-clay pt-5">
                <h3 className="text-2xl font-display">{title}</h3>
                <p className="mt-3 max-w-[32em] text-[17px] leading-[1.6] text-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <nav aria-label="More about the studio" className={`${wrap} flex flex-wrap gap-x-8 gap-y-2 pt-16`}>
        {PEOPLE.filter((o) => o !== p).map((o) => (
          <Link key={o.slug} href={`/about/${o.slug}`} className={`${textLink} py-1.5 text-[17px] font-medium`}>{o.name}, {o.role}</Link>
        ))}
        <Link href="/about" className={`${textLink} py-1.5 text-[17px] font-medium`}>About {COMPANY.name}</Link>
      </nav>

      <StartProject title="Talk to the studio about your space." message="Hello JK Interiors, I would like to talk about my project." />
    </div>
  );
}
