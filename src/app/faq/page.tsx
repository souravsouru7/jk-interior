import Breadcrumbs from "../../components/Breadcrumbs";
import Faqs from "../../components/Faqs";
import JsonLd from "../../components/JsonLd";
import StartProject from "../../components/StartProject";
import { ALL_FAQS, FAQ_GROUPS } from "../../lib/faqs";
import { pageMeta } from "../../lib/pageMeta";
import { faqSchema } from "../../lib/schema";

export const metadata = pageMeta({
  title: "Interior Design FAQ: Cost, Time, Warranty | JK Interiors Hyderabad",
  description: "Answers about JK Interiors, Hyderabad: services, timelines of 45 to 60 days, how quotes work, 10 year material warranty, 3D and VR previews, and how to start.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <div className="bg-bone text-ink">
      <JsonLd data={faqSchema(ALL_FAQS)} />
      <header className="mx-auto max-w-7xl px-5 pb-16 pt-32 sm:px-6 lg:pt-40">
        <Breadcrumbs crumbs={[["Home", "/"], ["FAQ", "/faq"]]} />
        <h1 className="type-hero mt-8 max-w-[12ch] font-display">Questions, answered plainly.</h1>
        <p className="mt-8 max-w-2xl text-lg leading-8 text-soft">What JK Interiors does, how long it takes, what it costs and what happens after handover.</p>
      </header>
      <div className="mx-auto max-w-7xl space-y-20 px-5 sm:px-6 lg:space-y-28">
        {FAQ_GROUPS.map((g) => (
          <section key={g.title} className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <h2 className="text-[32px] leading-[1.1] text-walnut font-display md:text-[42px]">{g.title}</h2>
            <Faqs items={g.items} />
          </section>
        ))}
      </div>
      <StartProject title="Still have a question? Ask us directly." message="Hello JK Interiors, I have a question." />
    </div>
  );
}
