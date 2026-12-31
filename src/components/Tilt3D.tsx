"use client";

import React, { useRef } from "react";

interface Tilt3DProps extends React.HTMLAttributes<HTMLElement> {
  as?: "article" | "div" | "section";
  maxTilt?: number;
  scale?: number;
  glare?: boolean;
  perspective?: number;
}

/**
 * Lightweight, zero-re-render CSS 3D tilt wrapper with optional cursor glare.
 * Mouse-only so mobile touch scrolling stays completely smooth and native.
 */
export function Tilt3D({
  as = "div",
  maxTilt = 7,
  scale = 1.016,
  glare = true,
  perspective = 950,
  className = "",
  style,
  children,
  ...rest
}: Tilt3DProps) {
  const ref = useRef<HTMLElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    const rx = (0.5 - py) * (maxTilt * 2);
    const ry = (px - 0.5) * (maxTilt * 2);
    el.style.setProperty("--tilt-mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--tilt-my", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--tilt-glare", "1");
    el.style.transform = `perspective(${perspective}px) rotateX(${rx.toFixed(
      2
    )}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scale},${scale},${scale})`;
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--tilt-glare", "0");
    el.style.transform = "";
  };

  const Tag = as;
  return (
    <Tag
      ref={ref as React.RefObject<never>}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={style}
      className={`tilt-3d ${className}`}
      {...rest}
    >
      {glare ? (
        <span aria-hidden="true" className="tilt-3d-glare" />
      ) : null}
      {children}
    </Tag>
  );
}
