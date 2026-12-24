import Image from "next/image";
import Link from "next/link";
import ClockPanel from "./ClockPanel";
import { FACTS, PROJECTS, STEPS, VOICES, WALL_LAYERS } from "./content";
import Footer from "../components/Footer";
import HomeHeader from "./HomeHeader";
import { MODE_SCRIPT } from "./mode";
import DoorForm from "./DoorForm";
import Opener from "./Opener";
import PeelControl from "./PeelControl";
import Quiz from "./Quiz";
import Stage from "./Stage";
import { pane, primary, secondary, textLink } from "./ui";
import { COMPANY, NUMBERS, PHONE } from "../lib/company";
import { whatsapp } from "./world";

const GENERAL = whatsapp("Hello JK Interiors, I would like to talk about my home.");
const body = "mt-6 max-w-[27em] text-[17px] leading-[1.6] text-ink/90 md:text-[19px]";
const stick = "live:sticky live:top-0 live:h-[100svh] live:overflow-hidden";

export default function Home() {
  return (
    <div className="home" data-mode="static" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      <Stage />
      <Opener />
      <HomeHeader current="/" />

      <div className="relative z-10">
        {/* 1. Chaos to calm */}
        <section data-story id="top" aria-label="Chaos to calm" className="live:h-[350vh]">
          <div className={`${stick} static-hero flex flex-col justify-center max-md:min-h-[100svh]`}>
            <div data-hero-chaos className={`${pane} live:absolute live:inset-x-0 live:top-0 still:!pb-6 still:!pt-32 md:!max-w-[900px]`}>
              <h1 className="type-hero max-w-[8.5em] still:!text-[clamp(28px,3vw,40px)] still:!tracking-normal">Every home starts as chaos.</h1>
              <p className={`${body} still:hidden`}>Scroll, and watch what sixty disciplined days do to it.</p>
              <div aria-hidden="true" className="mt-8 flex items-center gap-4 text-[17px] font-medium still:hidden max-md:mt-5">
                <span className="scroll-line" />
                Scroll
              </div>
            </div>

            <div data-order aria-hidden="true" className="absolute inset-x-0 bottom-24 hidden flex-col items-center gap-3 opacity-0 live:flex md:bottom-12">
              <span className="flex w-56 flex-col items-center gap-3 rounded-[2px] bg-bone/90 px-5 pb-4 pt-3 text-[17px] font-medium leading-none">
                Bringing order
                <span className="h-[2px] w-full overflow-hidden bg-clay-soft">
                  <span data-order-bar className="block h-full origin-left scale-x-0 bg-walnut" />
                </span>
              </span>
            </div>

            <div data-hero-calm data-at="0.97" className={`${pane} live:absolute live:inset-x-0 live:top-0 live:opacity-0 still:!pt-0 md:!max-w-[860px]`}>
              <h2 className="type-hero">
                Luxury interiors, <span className="block text-walnut-deep">executed without chaos.</span>
              </h2>
              <p className={`${body} max-md:mt-4`}>Premium turnkey interiors in Hyderabad, planned with clarity and built around how you actually live.</p>
              <div className="mt-8 flex flex-wrap gap-3 max-md:mt-5">
                <a href="#contact" className={primary}>Start your project</a>
                <a href="#process" className={secondary}>See how we work</a>
              </div>
              <ul className="mt-9 flex flex-wrap gap-x-8 gap-y-1 text-[17px] font-medium text-ink max-md:mt-5 max-md:text-[15px]">
                <li>{NUMBERS.projects} projects delivered</li>
                <li>{NUMBERS.days} days, start to keys</li>
                <li>10 yr material warranty</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Live clock lighting */}
        <section data-story id="hours" className="live:h-[170vh]">
          <div className={`${stick} relative`}>
            <div data-text className={`${pane} md:!static`}>
              <h2 className="type-title">A home that keeps your hours.</h2>
              <p className={`${body} max-md:mt-3`}>
                This page follows your clock: morning sun at breakfast, golden light at six, warm lamps after dark. Come back tomorrow morning.
              </p>
              <ClockPanel />
            </div>
          </div>
        </section>

        {/* 3. Process */}
        <section data-story id="process" tabIndex={-1} aria-label="How a JK home comes together" className="outline-none live:h-[600vh]">
          <div className={stick}>
            <div data-text className={`${pane} live:md:justify-between live:md:pb-16 live:md:pt-32 live:tall:!justify-end live:tall:!pb-[92px]`}>
              <div className="flex items-end justify-between gap-6 still:hidden md:block">
                <p aria-hidden="true" className="font-display text-ink">
                  <span className="block text-[17px] leading-none text-soft md:text-[22px]">Day</span>
                  <span data-day className="block text-[76px] leading-[0.95] tabular-nums tracking-[-2px] md:text-[clamp(120px,14vw,210px)] tall:!text-[88px]">01</span>
                </p>
              </div>
              <ol className="relative live:mt-3 live:h-[188px] still:space-y-14 md:live:h-[260px]">
                {STEPS.map((s, i) => (
                  <li key={s.name} data-step className={`live:absolute live:inset-x-0 live:top-0 ${i ? "live:opacity-0" : ""}`}>
                    <p className="text-[17px] font-medium text-walnut">
                      {s.name}
                      <span className="live:sr-only">, {s.days.toLowerCase()}</span>
                    </p>
                    <h2 className="mt-2 max-w-[9.5em] text-[32px] leading-[1.08] tracking-[-0.5px] md:text-[clamp(36px,3.7vw,56px)]">{s.title}</h2>
                    <p className="mt-3 max-w-[24em] text-[17px] text-soft md:mt-4 md:text-[19px]">{s.text}</p>
                  </li>
                ))}
              </ol>
              <ul aria-hidden="true" className="mt-4 flex gap-2 still:hidden md:max-w-[420px]">
                {STEPS.map((s) => (
                  <li key={s.name} data-mark className="h-[3px] flex-1 bg-clay-soft transition-colors duration-500 aria-[current=step]:bg-walnut" />
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 4. Behind the walls */}
        <section data-story id="behind-the-walls" tabIndex={-1} aria-label="Behind the walls" className="outline-none live:h-[190vh]">
          <div className={`${stick} relative`}>
            <div data-text className={`${pane} pointer-events-none !static [&_input]:pointer-events-auto`}>
              <h2 className="type-title relative max-w-[9em]">What sits behind a JK wall.</h2>
              <p className={`${body} relative md:max-w-[24em] max-md:mt-3`}>
                <span className="still:hidden">Drag across the wall to peel it back. </span>The parts you never see are the parts we supervise most.
              </p>
              <ul className="mt-6 space-y-1 text-[17px] font-medium live:sr-only">
                {WALL_LAYERS.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <div className="contents [&_[data-peel]]:pointer-events-auto">
                <PeelControl />
              </div>
            </div>
          </div>
        </section>

        {/* 5. Work and client voices */}
        <section data-story id="work" tabIndex={-1} aria-labelledby="work-title" className="bg-sand px-6 py-24 outline-none md:px-[5vw] md:py-36">
          <h2 id="work-title" className="type-title max-w-[12em]">Work and client voices.</h2>
          <ul className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-6 lg:gap-8">
            {PROJECTS.map((p, i) => (
              <li key={p.title} className={i === 0 ? "md:col-span-6" : "md:col-span-3"}>
                <Link href="/gallery" className="group block">
                  <div className={`relative overflow-hidden bg-clay-soft ${i === 0 ? "aspect-[4/3] md:aspect-auto md:h-[clamp(380px,42vw,640px)]" : "aspect-[4/5] md:aspect-auto md:h-[clamp(380px,42vw,640px)]"}`}>
                    <Image src={p.src} alt={p.alt} fill sizes={i === 0 ? "(min-width: 768px) 46vw, 90vw" : "(min-width: 768px) 23vw, 90vw"} className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]" />
                  </div>
                  <h3 className="mt-5 text-[26px] leading-tight">{p.title}</h3>
                  <p className="mt-1 text-soft">{p.detail}</p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-24 grid gap-12 md:mt-36 md:grid-cols-3 md:gap-10">
            {VOICES.map((v) => (
              <figure key={v.name} className="flex flex-col justify-between border-t border-clay pt-7">
                <blockquote className="font-display text-[23px] leading-[1.35] lg:text-[27px]">&ldquo;{v.quote}&rdquo;</blockquote>
                <figcaption className="mt-8">
                  <span className="block font-medium">{v.name}</span>
                  <span className="text-soft">{v.place}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <dl className="mt-24 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-clay pt-10 md:mt-32 md:grid-cols-3 lg:grid-cols-6">
            {FACTS.map(([n, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-2 text-soft">{label}</dt>
                <dd className="font-display text-[42px] leading-none lg:text-[54px]">{n}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 6. Your home in 3 taps */}
        <section data-story id="your-home" tabIndex={-1} aria-label="Your home in 3 taps" className="outline-none live:h-[190vh]">
          <div className={`${stick} flex items-center max-md:items-end still:py-24 md:pl-[5vw] live:tall:items-end md:live:tall:pb-16 live:max-md:pb-[57px]`}>
            <Quiz />
          </div>
        </section>

        {/* 7. Handover */}
        <section data-story id="contact" tabIndex={-1} aria-labelledby="contact-title" className="outline-none live:h-[220vh]">
          <div className={stick}>
            <div data-text className={pane}>
              <h2 id="contact-title" className="type-title">Your keys, at handover.</h2>
              <DoorForm />
              <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-medium max-md:hidden">
                <a href={GENERAL} target="_blank" rel="noopener noreferrer" className={textLink}>WhatsApp</a>
                <a href={`tel:${PHONE.tel}`} className={textLink}>{PHONE.label}</a>
                <a href={`mailto:${COMPANY.email}`} className={textLink}>{COMPANY.email}</a>
              </p>
            </div>
          </div>
        </section>

        <Footer className="max-md:pb-[calc(57px+env(safe-area-inset-bottom))]" />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-px border-t border-clay-soft bg-clay-soft pb-[env(safe-area-inset-bottom)] md:hidden">
        <a href={`tel:${PHONE.tel}`} className="flex min-h-[56px] items-center justify-center bg-bone text-[17px] font-medium text-ink">Call</a>
        <a href={GENERAL} target="_blank" rel="noopener noreferrer" className="flex min-h-[56px] items-center justify-center bg-walnut text-[17px] font-medium text-bone">WhatsApp</a>
      </div>
    </div>
  );
}

