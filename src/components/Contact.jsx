"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { leadLink, openWhatsApp } from "../lib/leadWhatsapp";
import { sendLead } from "../lib/sendLead";
import { COMPANY, MAP_EMBED, MAP_LINK, PHONE } from "../lib/company";
import { primary, textLink } from "../home/ui";
import WhatsAppSent from "./WhatsAppSent";

const contactItems = [
  {
    icon: Phone,
    label: "Phone",
    value: PHONE.label,
    href: `tel:${PHONE.tel}`,
  },
  ...COMPANY.phones.slice(1).map((phone, i) => ({
    icon: Phone,
    label: `Phone ${i + 2}`,
    value: phone.label,
    href: `tel:${phone.tel}`,
  })),
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Message the studio",
    href: `https://wa.me/${PHONE.digits}`,
  },
  {
    icon: Mail,
    label: "Email",
    value: COMPANY.email,
    href: `mailto:${COMPANY.email}`,
  },
  {
    icon: Clock,
    label: "Response",
    value: "Usually within 24 hours",
    href: null,
  },
];

const projectTypes = [
  "Residential",
  "Commercial",
  "Modular Kitchen",
  "Custom Furniture",
  "Interior Styling",
  "Full Turnkey",
];

const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    projectType: "Residential",
    budget: "",
    message: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const lead = { ...formData, source: "Contact page" };
    const url = leadLink(lead);
    const opened = openWhatsApp(url);
    setIsSubmitting(true);
    setSent(null);

    let saved = false;
    try {
      await sendLead(lead);
      saved = true;
      setFormData({
        name: "",
        email: "",
        phone: "",
        projectType: "Residential",
        budget: "",
        message: "",
      });
    } catch (error) {
      // The message can still go through on WhatsApp, so keep what was typed.
      console.error("Lead not saved:", error);
    }
    setSent({ opened, saved, url });
    setIsSubmitting(false);
  };

  return (
    <main className="bg-bone text-ink">
      <section className="relative min-h-[82vh] overflow-hidden pt-28 text-bone">
        <img
          src="https://images.unsplash.com/photo-1600566752355-35792bedcfea?q=80&w=2200"
          alt="Interior design consultation room"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(51,39,31,0.76),rgba(51,39,31,0.4)_50%,rgba(51,39,31,0.12)),linear-gradient(180deg,rgba(51,39,31,0.3),rgba(51,39,31,0.2))]" />

        <div className="relative z-10 mx-auto flex min-h-[calc(82vh-7rem)] max-w-7xl flex-col justify-end px-5 pb-16 sm:px-6 lg:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="max-w-5xl"
          >
            <p className="text-[17px] font-medium text-clay-soft">
              Contact JK Interiors
            </p>
            <h1 className="mt-5 max-w-[11ch] type-hero font-display">
              Let us begin with your space.
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-bone/85">
              Tell us what you want to create. We will help you define the design direction,
              scope, timeline, and next step.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20 lg:py-32">
        <motion.aside
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <p className="text-[17px] font-medium text-walnut">
            Studio Desk
          </p>
          <h2 className="mt-5 max-w-[10ch] type-title font-display">
            Share the brief.
          </h2>
          <p className="mt-7 max-w-md text-[17px] leading-[1.6] text-soft">
            A good consultation starts with context: the site, rooms involved, budget comfort,
            timeline, and the feeling you want the finished space to carry.
          </p>

          <div className="mt-10 grid gap-px overflow-hidden border border-clay-soft bg-clay-soft">
            {contactItems.map((item) => {
              const content = (
                <div className="flex items-start gap-4 bg-bone p-5 transition-colors hover:bg-sand">
                  <item.icon className="mt-1 h-5 w-5 flex-shrink-0 text-walnut" />
                  <div>
                    <p className="text-[17px] font-medium text-soft">
                      {item.label}
                    </p>
                    <p className="mt-2 break-words text-[17px] font-medium text-ink">
                      {item.value}
                    </p>
                  </div>
                </div>
              );

              return item.href ? (
                <a key={item.label} href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}>
                  {content}
                </a>
              ) : (
                <div key={item.label}>{content}</div>
              );
            })}
          </div>
        </motion.aside>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, delay: 0.08, ease: "easeOut" }}
          className="bg-sand p-5 shadow-[0_24px_80px_rgba(51,39,31,0.08)] sm:p-8 lg:p-10"
        >
          <div className="mb-8 flex items-end justify-between gap-6 border-b border-clay-soft pb-6">
            <div>
              <p className="text-[17px] font-medium text-walnut">
                Project Inquiry
              </p>
              <h3 className="mt-3 text-3xl sm:text-4xl font-display">
                Consultation request
              </h3>
            </div>
            <Send className="hidden h-7 w-7 text-walnut sm:block" />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className="text-[17px] font-medium text-soft">
                Name
              </span>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="mt-3 w-full border border-clay bg-bone px-4 py-4 outline-none transition-colors focus:border-walnut"
              />
            </label>

            <label>
              <span className="text-[17px] font-medium text-soft">
                Phone
              </span>
              <input
                name="phone"
                pattern="[^0-9]*([0-9][^0-9]*){10,15}"
                title="Enter a 10-digit number."
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                required
                className="mt-3 w-full border border-clay bg-bone px-4 py-4 outline-none transition-colors focus:border-walnut"
              />
            </label>
          </div>

          <label className="mt-5 block">
            <span className="text-[17px] font-medium text-soft">
              Email
            </span>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="mt-3 w-full border border-clay bg-bone px-4 py-4 outline-none transition-colors focus:border-walnut"
            />
          </label>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <label>
              <span className="text-[17px] font-medium text-soft">
                Project Type
              </span>
              <select
                name="projectType"
                value={formData.projectType}
                onChange={handleChange}
                className="mt-3 w-full border border-clay bg-bone px-4 py-4 outline-none transition-colors focus:border-walnut"
              >
                {projectTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </label>

            <label>
              <span className="text-[17px] font-medium text-soft">
                Budget Range
              </span>
              <input
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                placeholder="Optional"
                className="mt-3 w-full border border-clay bg-bone px-4 py-4 outline-none transition-colors focus:border-walnut"
              />
            </label>
          </div>

          <label className="mt-5 block">
            <span className="text-[17px] font-medium text-soft">
              Project Notes
            </span>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={7}
              placeholder="Tell us about the rooms, location, timeline, and what you want the space to feel like."
              className="mt-3 w-full resize-none border border-clay bg-bone px-4 py-4 outline-none transition-colors focus:border-walnut"
            />
          </label>

          {sent && <WhatsAppSent sent={sent} className="mt-5" />}

          <motion.button
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={isSubmitting}
            className={`${primary} mt-6 w-full gap-3 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {isSubmitting ? "Sending" : "Send on WhatsApp"}
            <ArrowUpRight className="h-5 w-5" />
          </motion.button>
        </motion.form>
      </section>

      <section className="bg-sand text-ink">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:py-28">
          <div>
            <p className="flex items-center gap-2 text-[17px] font-medium text-walnut">
              <MapPin className="h-4 w-4" /> Location
            </p>
            <h2 className="mt-5 max-w-[11ch] type-title font-display">
              Visit or call the studio.
            </h2>
            <p className="mt-7 max-w-md text-[17px] leading-[1.6] text-soft">
              {COMPANY.address}
            </p>
            <a href={MAP_LINK} target="_blank" rel="noopener noreferrer" className={`${textLink} mt-3 inline-block py-2 text-[17px] font-medium`}>
              Get directions
            </a>
          </div>

          <div className="min-h-[360px] overflow-hidden bg-clay-soft">
            <iframe
              src={MAP_EMBED}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: 360 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="JK Interiors location map"
            />
          </div>
        </div>
      </section>
    </main>
  );
};

export default Contact;
