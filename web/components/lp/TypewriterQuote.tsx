"use client";

// Types a quote out like an old typewriter: one character at a time with uneven,
// clunky timing and a highlighter bar on the newest letter. Every character is
// in the layout from the start (untyped ones are just transparent), so lines
// never reflow while it types. Screen readers get the plain text once, and with
// reduced motion (or before JavaScript runs) the whole quote simply shows.

import { useEffect, useRef } from "react";

export interface QuoteSegment { text: string; highlight?: boolean }

export default function TypewriterQuote({ segments }: { segments: QuoteSegment[] }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = Array.from(root.querySelectorAll<HTMLSpanElement>(".tw-c"));
    root.classList.add("tw-armed");
    let i = 0, timer = 0;

    // Uneven keystrokes: a jittery base rhythm, the odd stall, and a beat after
    // commas and full stops, like a person at a manual typewriter.
    const delayAfter = (ch: string) => {
      if (ch === ".") return 430;
      if (ch === ",") return 210;
      if (ch === " ") return 40 + Math.random() * 35;
      const stall = Math.random() < 0.06 ? 120 + Math.random() * 100 : 0;
      return 24 + Math.random() * 46 + stall;
    };

    const step = () => {
      if (i > 0) chars[i - 1].classList.remove("tw-cur");
      if (i >= chars.length) {
        // park the bar on the last letter, blink it a few times, then let it go
        chars[chars.length - 1]?.classList.add("tw-cur");
        root.classList.add("tw-done");
        return;
      }
      chars[i].classList.add("tw-on", "tw-cur");
      const ch = chars[i].textContent ?? "";
      i += 1;
      timer = window.setTimeout(step, delayAfter(ch));
    };

    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      timer = window.setTimeout(step, 450);
    }, { threshold: 0.6 });
    io.observe(root);

    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      root.classList.remove("tw-armed", "tw-done");
      for (const c of chars) c.classList.remove("tw-on", "tw-cur");
    };
  }, []);

  return (
    <>
      <span className="visually-hidden">{segments.map((s) => s.text).join("")}</span>
      <span ref={ref} className="tw" aria-hidden="true">
        {segments.map((s, si) => (
          <span key={si} className={s.highlight ? "lp-voice-hl" : undefined}>
            {Array.from(s.text).map((ch, ci) => <span key={ci} className="tw-c">{ch}</span>)}
          </span>
        ))}
      </span>
    </>
  );
}
