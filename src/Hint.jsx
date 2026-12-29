import React, { useEffect, useRef, useState } from "react";
import { X, ArrowRight } from "lucide-react";
import { nudges, observe } from "./guidance";

// Only keep a short window of actions. Never open a modal or take focus.
export function useHints() {
  const [hint, setHint] = useState(null);
  const log = useRef([]);
  const shown = useRef(new Set());
  const last = useRef(-Infinity);
  const quiet = useRef(false);
  const clear = () => setHint(null);
  function note(action) {
    clear();
    if (quiet.current) return;
    const now = performance.now();
    const { recent, hint: kind } = observe(log.current, action, now);
    log.current = recent;
    if (
      !kind ||
      shown.current.has(kind) ||
      shown.current.size >= 2 ||
      now - last.current < 90000
    )
      return;
    shown.current.add(kind);
    log.current = [];
    last.current = now;
    setHint(kind);
  }
  useEffect(() => {
    if (!hint) return;
    const hide = () => {
      if (document.hidden) clear();
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [hint]);
  return {
    hint,
    note,
    clear,
    mute() {
      quiet.current = true;
      clear();
    },
  };
}
export function Hint({ tips, open, finish }) {
  const [title, body, cta, action] = nudges[tips.hint];
  function act() {
    tips.clear();
    if (action === "result") finish();
    else open(action === "zoom" ? 1 : action);
  }
  return (
    <section className="coach" aria-label="操作建议">
      <button className="dismiss" aria-label="关闭建议" onClick={tips.clear}>
        <X />
      </button>
      <div role="status">
        <strong>{title}</strong>
        <p>{body}</p>
      </div>
      <div className="coachActions">
        <button onClick={act}>
          {cta}
          <ArrowRight />
        </button>
        <button onClick={tips.mute}>本次不再提示</button>
      </div>
    </section>
  );
}
