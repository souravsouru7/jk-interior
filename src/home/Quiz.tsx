"use client";

import { useEffect, useRef, useState } from "react";
import { primary, textLink } from "./ui";
import { whatsapp, world, type Answers, type Cook, type When, type Who } from "./world";

type Option = { value: Who | When | Cook; label: string; change: string };
const QUESTIONS: { key: keyof Answers; title: string; options: Option[] }[] = [
  {
    key: "who",
    title: "Who lives here?",
    options: [
      { value: "couple", label: "Just the two of us", change: "An open living area, with room left to breathe" },
      { value: "children", label: "A family with children", change: "A six-seat dining table beside the kitchen" },
      { value: "parents", label: "Parents live with us too", change: "A six-seat dining table, and an armchair for your parents" },
    ],
  },
  {
    key: "when",
    title: "When are you home most?",
    options: [
      { value: "mornings", label: "Mornings", change: "Bright morning light, and breakfast laid on the island" },
      { value: "evenings", label: "Evenings", change: "Warm lamps and low light for the evening" },
      { value: "allday", label: "All day, I work from home", change: "A desk and chair by the window" },
    ],
  },
  {
    key: "cook",
    title: "How much do you cook?",
    options: [
      { value: "orderin", label: "Mostly order in", change: "A compact kitchen that stays out of the way" },
      { value: "everyday", label: "Everyday meals", change: "A full kitchen with an island for everyday meals" },
      { value: "cooking", label: "Cooking is my thing", change: "A longer island under a second row of pendants" },
    ],
  },
];

const pick = (a: Answers, i: number) => QUESTIONS[i].options.find((o) => o.value === a[QUESTIONS[i].key]);

/** The answers given so far as plain text, or "" if the quiz was skipped. */
export const describeAnswers = (a: Answers) =>
  QUESTIONS.map((q, i) => pick(a, i) && `${q.title} ${pick(a, i)!.label}`)
    .filter(Boolean)
    .join("\n");

export default function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (moved.current) title.current?.focus({ preventScroll: true });
  }, [step]);
  useEffect(() => () => void (world.answers = {}), []);

  const update = (next: Answers, to: number) => {
    moved.current = true;
    world.answers = next;
    setAnswers(next);
    setStep(to);
  };

  const done = step === QUESTIONS.length;
  const message = `Hello JK Interiors, here is my home.\n${QUESTIONS.map((q, i) => `${q.title} ${pick(answers, i)?.label ?? ""}`).join("\n")}`;
  const heading = "text-[30px] leading-[1.1] outline-none md:text-[42px]";

  return (
    <div className="w-full bg-bone p-6 shadow-[0_24px_70px_-24px_rgba(51,39,31,.45)] max-md:pb-7 md:max-w-[440px] md:rounded-[2px] md:p-9">
      <div role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={3} aria-valuenow={step} className="flex gap-2">
        {QUESTIONS.map((q, i) => (
          <span key={q.key} className="h-[3px] flex-1 overflow-hidden bg-clay-soft">
            <span className={`block h-full origin-left bg-walnut transition-transform duration-500 ${i < step ? "scale-x-100" : "scale-x-0"}`} />
          </span>
        ))}
      </div>
      <div key={step} className="quiz-step mt-6">
        {done ? (
          <>
            <h2 ref={title} tabIndex={-1} className={heading}>
              Here is your home.
            </h2>
            <ul className="mt-5 divide-y divide-clay-soft border-y border-clay-soft">
              {QUESTIONS.map((q, i) => (
                <li key={q.key} className="py-3 text-[17px] leading-snug text-soft">
                  {pick(answers, i)?.change}
                </li>
              ))}
            </ul>
            <a href={whatsapp(message)} target="_blank" rel="noopener noreferrer" className={`${primary} mt-6 w-full text-center`}>
              Send this to JK on WhatsApp
            </a>
            <button type="button" onClick={() => update({}, 0)} className={`${textLink} mt-3 min-h-[44px] w-full text-center font-medium`}>
              Change answers
            </button>
          </>
        ) : (
          <>
            <h2 ref={title} tabIndex={-1} className={heading}>
              {QUESTIONS[step].title}
            </h2>
            <p className="mt-2 text-[17px] text-soft">
              {step === 0 ? "Three taps, and the room rearranges for you." : `Question ${step + 1} of 3`}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              {QUESTIONS[step].options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => update({ ...answers, [QUESTIONS[step].key]: o.value }, step + 1)}
                  className="min-h-[52px] rounded-[2px] border border-clay px-5 py-3 text-left text-[17px] font-medium leading-snug text-ink transition-colors duration-200 hover:border-walnut hover:bg-sand"
                >
                  {o.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
