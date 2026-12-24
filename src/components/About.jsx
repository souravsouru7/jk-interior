"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Clock,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { GLANCE, NUMBERS, PRINCIPLES } from "../lib/company";
import { PEOPLE } from "../lib/people";
import { primary, textLink } from "../home/ui";

const stats = [
  { icon: Users, value: NUMBERS.clients, label: "happy clients" },
  { icon: Briefcase, value: NUMBERS.projects, label: "projects delivered" },
  { icon: Award, value: NUMBERS.years, label: "years of experience" },
  { icon: ShieldCheck, value: NUMBERS.warranty, label: `material warranty, with ${NUMBERS.maintenance} of free maintenance` },
];

const values = [
  "Design around real routines",
  "Keep materials calm and durable",
  "Resolve storage before styling",
  "Communicate clearly through execution",
  "Protect budget with smart priorities",
  "Finish every detail with discipline",
];

const About = () => {
  return (
    <main className="bg-bone text-ink">
      <section className="relative min-h-[90vh] overflow-hidden pt-28 text-bone">
        <img
          src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=80&w=2200"
          alt="Bright living room with a sofa and large windows"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(51,39,31,0.76),rgba(51,39,31,0.42)_48%,rgba(51,39,31,0.12)),linear-gradient(180deg,rgba(51,39,31,0.28),rgba(51,39,31,0.22))]" />

        <div className="relative z-10 mx-auto flex min-h-[calc(90vh-7rem)] max-w-7xl flex-col justify-end px-5 pb-16 sm:px-6 lg:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="max-w-5xl"
          >
            <p className="text-[17px] font-medium text-clay-soft">
              About JK Interiors
            </p>
            <h1 className="mt-5 max-w-[11ch] type-hero font-display">
              Spaces with quiet confidence.
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-bone/85">
              A Hyderabad-based interior design studio creating practical, elegant, and deeply
              personal spaces for homes and businesses.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <p className="text-[17px] font-medium text-walnut">
            Studio Story
          </p>
          <h2 className="mt-5 max-w-[12ch] type-title font-display">
            Designing experiences, not just rooms.
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, delay: 0.08, ease: "easeOut" }}
          className="space-y-8"
        >
          <p className="text-2xl font-medium leading-10 text-ink">
            JK Interiors works with clients who want spaces that feel beautiful, efficient, and
            natural to use. We combine design sensitivity with site discipline, so the final result
            is not only photogenic but livable.
          </p>
          <p className="max-w-2xl text-[17px] leading-[1.6] text-soft">
            Our team guides each project from first conversation to final handover, translating your
            lifestyle, brand, budget, and site conditions into a clear design direction. The work is
            edited, functional, and warm, with attention to storage, light, materials, and execution.
          </p>
        </motion.div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-24 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="relative min-h-[520px] overflow-hidden bg-clay-soft"
        >
          <img
            src="https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=1800"
            alt="Living room with a sofa, table and soft lighting"
            className="h-full w-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/80 to-transparent p-6 text-bone sm:p-8">
            <p className="text-[17px] font-medium text-bone/85">
              Residential / Commercial
            </p>
            <h3 className="mt-3 max-w-lg text-3xl font-display">
              Interiors planned for comfort, storage, and a lasting visual language.
            </h3>
          </div>
        </motion.div>

        <div className="grid gap-5">
          {[
            ["https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1000", "Living room in quiet neutral tones"],
            ["https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=1000", "Modular kitchen with a long worktop"],
          ].map(([src, alt], index) => (
            <motion.div
              key={src}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.65, delay: index * 0.08, ease: "easeOut" }}
              className="min-h-[250px] overflow-hidden bg-clay-soft"
            >
              <img src={src} alt={alt} className="h-full w-full object-cover" />
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-y border-clay-soft bg-bone">
        <div className="mx-auto grid max-w-7xl gap-px overflow-hidden bg-clay-soft px-5 py-16 sm:grid-cols-2 sm:px-6 sm:py-24 lg:grid-cols-4 lg:py-32">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55, delay: index * 0.06, ease: "easeOut" }}
              className="bg-bone p-7"
            >
              <stat.icon className="h-6 w-6 text-walnut" />
              <p className="mt-12 font-display text-5xl">{stat.value}</p>
              <p className="mt-3 text-[17px] font-medium text-soft">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="founders" className="mx-auto max-w-7xl px-5 pt-24 sm:px-6 lg:pt-32">
        <h2 className="type-title max-w-[14ch] font-display">The people behind JK Interiors</h2>
        <ul className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2">
          {PEOPLE.map((person) => (
            <li key={person.slug} className="border-t border-clay pt-6">
              <h3 className="font-display text-[32px] leading-[1.1] md:text-[42px]">
                <Link href={`/about/${person.slug}`} className="transition-colors hover:text-walnut">{person.name}</Link>
              </h3>
              <p className="mt-2 text-[17px] font-medium text-walnut">
                {person.role}, {person.qualification}, {person.experience} of experience
              </p>
              <p className="mt-5 max-w-[34em] text-[17px] leading-[1.6] text-soft">{person.answer}</p>
              <Link href={`/about/${person.slug}`} className={`${textLink} mt-3 inline-block py-2 text-[17px] font-medium`}>
                More about {person.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-32">
        <h2 className="type-title max-w-[10ch] font-display">JK Interiors at a glance</h2>
        <dl className="border-b border-clay-soft">
          {[...GLANCE, ...PRINCIPLES].map(([label, value]) => (
            <div key={label} className="grid gap-1 border-t border-clay-soft py-4 text-[17px] leading-[1.6] sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="font-medium text-walnut">{label}</dt>
              <dd className="min-w-0 break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-sand text-ink">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          >
            <p className="flex items-center gap-2 text-[17px] font-medium text-walnut">
              <HeartHandshake className="h-4 w-4" /> Our Standard
            </p>
            <h2 className="mt-5 max-w-[12ch] type-title font-display">
              What clients can expect.
            </h2>
            <p className="mt-7 max-w-md text-[17px] leading-[1.6] text-soft">
              Professional design is a partnership. We keep the process transparent, focused, and
              grounded in decisions that improve the finished space.
            </p>
          </motion.div>

          <div className="grid gap-px overflow-hidden bg-clay sm:grid-cols-2">
            {values.map((value, index) => (
              <motion.div
                key={value}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: "easeOut" }}
                className="bg-sand p-6"
              >
                <Check className="h-5 w-5 text-walnut" />
                <p className="mt-8 font-display text-[22px] leading-snug">{value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-bone">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:py-28">
          <div className="grid gap-8 border-y border-clay-soft py-12 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-[17px] font-medium text-walnut">
                <Sparkles className="h-4 w-4" /> Work With Us
              </p>
              <h2 className="mt-5 max-w-3xl type-title font-display">
                Tell us what your space needs to become.
              </h2>
            </div>
            <Link
              href="/contact"
              className={`${primary} w-full gap-3 sm:w-auto`}
            >
              Start A Project <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default About;
