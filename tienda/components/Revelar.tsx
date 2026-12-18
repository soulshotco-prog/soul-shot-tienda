"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

// El rótulo se desplaza 8 px y aparece en 220 ms al entrar en pantalla. Sin JavaScript se ve igual.
export function Revelar({ children, como: Como = "div" }: { children: ReactNode; como?: "div" | "h2" | "p" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add("revelar");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        el.classList.add("visible");
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Como ref={ref as never}>{children}</Como>;
}
