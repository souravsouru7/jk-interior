"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendLead } from "../lib/sendLead";
import { describeAnswers } from "./Quiz";
import { primary, textLink } from "./ui";
import { whatsapp, world } from "./world";

type Values = { name: string; phone: string; email: string; message: string };
type Key = keyof Values;
const EMPTY: Values = { name: "", phone: "", email: "", message: "" };

const check = (v: Values, step: number) => {
  const wrong: Partial<Record<Key, string>> = {};
  const digits = v.phone.replace(/\D/g, "").length;
  if (step === 0) {
    if (!v.name.trim()) wrong.name = "Please enter your name.";
    if (digits < 10 || digits > 15) wrong.phone = "Enter a 10-digit number.";
  } else if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) wrong.email = "This email looks incomplete.";
  return wrong;
};

const input =
  "mt-1.5 block w-full rounded-[2px] border bg-bone px-4 py-3 text-[17px] leading-snug text-ink outline-none transition-colors placeholder:text-soft/70 focus:border-walnut focus:ring-1 focus:ring-walnut";

/** Asks for the visitor's details by putting their name on the front door. */
export default function DoorForm() {
  const [values, setValues] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState<Partial<Record<Key, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "failed" | "done">("idle");
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const welcome = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const moved = useRef(false);

  useEffect(
    () => () => {
      world.plate = "";
      world.leaning = world.unlocked = false;
    },
    [],
  );
  useEffect(() => {
    if (moved.current) form.current?.querySelector<HTMLElement>("[data-field]")?.focus({ preventScroll: true });
  }, [step]);
  useEffect(() => {
    if (state === "done") welcome.current?.focus({ preventScroll: true });
  }, [state]);

  const set = (key: Key, value: string) => {
    if (key === "name") world.plate = value.trim();
    setValues((v) => ({ ...v, [key]: value }));
    setWrong((w) => ({ ...w, [key]: undefined }));
  };

  const go = (to: number) => {
    moved.current = true;
    setStep(to);
  };

  const fullMessage = () => {
    const quiz = describeAnswers(world.answers);
    return [values.message.trim(), quiz && `Your home in 3 taps:\n${quiz}`].filter(Boolean).join("\n\n");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = check(values, step);
    setWrong(found);
    const first = Object.keys(found)[0];
    if (first) return document.getElementById(`door-${first}`)?.focus();
    if (step === 0) return go(1);
    if (busy.current) return;
    busy.current = true;
    setState("sending");
    try {
      await sendLead({
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        message: fullMessage(),
        source: "Home page door",
        website: trap.current?.value,
      });
      world.leaning = false;
      world.unlocked = true;
      setState("done");
    } catch {
      setState("failed");
    } finally {
      busy.current = false;
    }
  };

  const plate = (
    <div aria-hidden="true" className="brass mb-6 hidden w-full max-w-[340px] rounded-[3px] px-6 py-4 text-center font-display still:block">
      <span className="block text-[15px] leading-tight">The home of</span>
      <span className={`mt-1 block truncate text-[30px] leading-tight ${values.name.trim() ? "" : "opacity-40"}`}>{values.name.trim() || "Your name"}</span>
    </div>
  );

  if (state === "done")
    return (
      <div className="quiz-step mt-6 max-w-[440px]">
        {plate}
        <h3 ref={welcome} tabIndex={-1} className="break-words text-[30px] leading-[1.1] text-walnut outline-none md:text-[42px]">
          Welcome&nbsp;home, <span className="inline-block max-w-full">{values.name.trim().split(/\s+/)[0]}.</span>
        </h3>
        <p className="mt-3 text-[17px] text-ink/90 md:text-[19px]">Your details are with us. We usually call back within 24 hours.</p>
      </div>
    );

  const field = (key: Key, label: string, props: Record<string, string | number>, optional = false) => {
    const Tag = key === "message" ? "textarea" : "input";
    return (
      <div className="min-w-0">
        <label htmlFor={`door-${key}`} className="block text-[17px] font-medium leading-tight">
          {label}
          {optional && <span className="font-normal text-soft"> (optional)</span>}
        </label>
        <Tag
          id={`door-${key}`}
          name={key}
          data-field
          value={values[key]}
          onChange={(e: { target: { value: string } }) => set(key, e.target.value)}
          aria-invalid={!!wrong[key]}
          aria-describedby={wrong[key] ? `door-${key}-error` : undefined}
          className={`${input} ${wrong[key] ? "border-[#a3341f]" : "border-clay"} ${key === "message" ? "resize-none" : ""}`}
          {...props}
        />
        {wrong[key] && (
          <p id={`door-${key}-error`} role="alert" className="mt-1.5 text-[15px] font-medium leading-tight text-[#a3341f]">
            {wrong[key]}
          </p>
        )}
      </div>
    );
  };

  const note = `Hello JK Interiors, I would like to talk about my home.\nName: ${values.name.trim()}\nPhone: ${values.phone.trim()}${
    values.email.trim() ? `\nEmail: ${values.email.trim()}` : ""
  }${state === "failed" && fullMessage() ? `\n${fullMessage()}` : ""}`;

  return (
    <form
      ref={form}
      noValidate
      onSubmit={submit}
      onFocus={() => void (world.leaning = true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) world.leaning = false;
      }}
      aria-label="Tell us about your home"
      className="mt-6 max-w-[440px] max-md:mt-3"
    >
      <p className="mb-5 text-[17px] leading-[1.5] text-ink/90 max-md:mb-4 md:text-[19px]">
        {step === 0 ? "Put your name on the door, and we will call you about your home." : "Anything we should know before we call?"}
      </p>
      {plate}
      <div key={step} className={`quiz-step grid gap-4 max-md:gap-3 ${step === 0 ? "grid-cols-2" : ""}`}>
        {step === 0 ? (
          <>
            {field("name", "Your name", { autoComplete: "name", maxLength: 80 })}
            {field("phone", "Phone", { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 30 })}
          </>
        ) : (
          <>
            {field("email", "Email", { type: "email", inputMode: "email", autoComplete: "email", maxLength: 160 }, true)}
            {field("message", "Your home", { rows: 2, maxLength: 2000, placeholder: "Rooms, area, budget" }, true)}
          </>
        )}
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div role="alert">
        {state === "failed" && (
          <p className="mt-4 text-[17px] leading-snug text-ink">
            That did not go through, and nothing you typed is lost. Try again, or{" "}
            <a href={whatsapp(note)} target="_blank" rel="noopener noreferrer" className={`${textLink} font-medium`}>
              send it on WhatsApp
            </a>
            .
          </p>
        )}
      </div>
      <div className="mt-5 flex items-center gap-6 max-md:mt-4">
        <button type="submit" aria-disabled={state === "sending"} className={`${primary} aria-disabled:opacity-70`}>
          {step === 0 ? "Next" : state === "sending" ? "Unlocking…" : "Unlock my home"}
        </button>
        {step === 1 && state !== "sending" && (
          <button type="button" onClick={() => go(0)} className={`${textLink} min-h-[44px] font-medium`}>
            Back
          </button>
        )}
      </div>
    </form>
  );
}
