import { useEffect, useRef } from "react";
import { textLink } from "../home/ui";

/** Shown after a form was handed to WhatsApp, where the visitor still has to press send. */
export default function WhatsAppSent({ sent, className = "" }) {
  const box = useRef(null);
  useEffect(() => {
    box.current.scrollIntoView({ block: "nearest" });
  }, [sent]);

  return (
    <div ref={box} role="status" className={`border border-clay bg-sand p-4 text-[17px] leading-[1.6] text-ink ${className}`}>
      {sent.opened
        ? "WhatsApp has opened with your details filled in. Press send there to reach us."
        : "Your browser did not open WhatsApp. Use the link below, then press send."}
      {sent.saved && " We have your details too, and will get back to you soon."}
      <a href={sent.url} target="_blank" rel="noopener noreferrer" className={`${textLink} mt-2 block w-fit font-medium`}>
        {sent.opened ? "Open WhatsApp again" : "Open WhatsApp"}
      </a>
    </div>
  );
}
