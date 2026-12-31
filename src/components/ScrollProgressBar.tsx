"use client";

import React, { useEffect, useState } from "react";

export function ScrollProgressBar() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const denom = h.scrollHeight - h.clientHeight;
      setPct(denom > 0 ? Math.min(100, (h.scrollTop / denom) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      id="bar"
      className="scroll-progress-bar"
      style={{ width: `${pct}%` }}
      aria-hidden="true"
    />
  );
}
