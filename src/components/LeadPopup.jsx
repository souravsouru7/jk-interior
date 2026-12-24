"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Phone, X } from "lucide-react";
import { leadLink, openWhatsApp } from "../lib/leadWhatsapp";
import { sendLead } from "../lib/sendLead";
import { PHONE } from "../lib/company";
import { primary } from "../home/ui";
import WhatsAppSent from "./WhatsAppSent";
import { LogoStacked } from "./Logo";

const SEEN = "jk-popup-seen";

/** Storage can be blocked by the browser; the popup then works without memory. */
const seen = () => {
  try {
    return !!sessionStorage.getItem(SEEN);
  } catch {
    return false;
  }
};

const LeadPopup = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });

  useEffect(() => {
    // The contact page already has the form. Elsewhere it opens once per visit, half way
    // down: Google ranks pages lower when a popup covers them straight away on phones.
    if (pathname === "/contact" || seen()) return;
    const onScroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (room <= 0 || window.scrollY < room / 2) return;
      window.removeEventListener("scroll", onScroll);
      try {
        sessionStorage.setItem(SEEN, "1");
      } catch {}
      setIsOpen(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    // Label kept as it was, so leads in the Sheet stay grouped together.
    const lead = { ...formData, source: "5 second website popup" };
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
        phone: "",
        email: "",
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
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-popup-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.96 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-bone text-ink shadow-[0_30px_100px_rgba(51,39,31,0.38)] lg:grid-cols-[0.9fr_1.1fr]"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close popup form"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center bg-bone/95 text-ink shadow-sm transition-colors hover:bg-walnut hover:text-bone"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative hidden min-h-[520px] overflow-hidden lg:block">
              <img
                src="https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1200"
                alt="Warm, softly lit home interior"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(51,39,31,0.18),rgba(51,39,31,0.72))]" />
              <div className="absolute bottom-0 left-0 right-0 p-8 text-bone">
                <LogoStacked className="h-auto w-[104px]" />
                <h2 className="mt-8 text-5xl leading-[0.92] font-display">
                  Start your dream space.
                </h2>
                <p className="mt-5 text-[17px] leading-[1.6] text-bone/85">
                  Share your details and our team will call you with the next practical step.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 pt-16 sm:p-8 sm:pt-16 lg:p-10">
              <p className="text-[17px] font-medium text-walnut">
                Free Consultation
              </p>
              <h2
                id="lead-popup-title"
                className="mt-4 max-w-[11ch] type-title font-display"
              >
                Design starts here.
              </h2>
              <p className="mt-5 text-[17px] leading-[1.6] text-soft">
                Get a call back for residential, commercial, modular kitchen, and turnkey interior work.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="text-[17px] font-medium text-soft">
                    Name
                  </span>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="mt-2 w-full border border-clay bg-bone px-4 py-3.5 outline-none transition-colors focus:border-walnut"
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
                    className="mt-2 w-full border border-clay bg-bone px-4 py-3.5 outline-none transition-colors focus:border-walnut"
                  />
                </label>
              </div>

              <label className="mt-4 block">
                <span className="text-[17px] font-medium text-soft">
                  Email
                </span>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-2 w-full border border-clay bg-bone px-4 py-3.5 outline-none transition-colors focus:border-walnut"
                />
              </label>

              <label className="mt-4 block">
                <span className="text-[17px] font-medium text-soft">
                  Requirement
                </span>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Tell us your room type, location, or budget."
                  className="mt-2 w-full resize-none border border-clay bg-bone px-4 py-3.5 outline-none transition-colors focus:border-walnut"
                />
              </label>

              {sent && <WhatsAppSent sent={sent} className="mt-5" />}

              <motion.button
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={isSubmitting}
                className={`${primary} mt-5 w-full gap-3 disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {isSubmitting ? "Sending" : "Send on WhatsApp"}
                <ArrowUpRight className="h-5 w-5" />
              </motion.button>

              <a
                href={`tel:${PHONE.tel}`}
                className="mt-5 flex items-center justify-center gap-2 text-[17px] font-medium text-soft transition-colors hover:text-walnut"
              >
                <Phone className="h-4 w-4" />
                Call {PHONE.label}
              </a>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LeadPopup;
