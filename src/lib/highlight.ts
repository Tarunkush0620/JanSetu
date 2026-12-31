"use client";

let activeBadge: HTMLDivElement | null = null;
let activeTimer: ReturnType<typeof setTimeout> | null = null;
let activeEl: HTMLElement | null = null;

export function clearHighlight() {
  if (activeTimer) {
    clearTimeout(activeTimer);
    activeTimer = null;
  }
  if (activeEl) {
    activeEl.classList.remove("voqalize-spotlight");
    activeEl = null;
  }
  if (activeBadge) {
    activeBadge.remove();
    activeBadge = null;
  }
}

export function pointToElement(
  elementId: string,
  label = "JanSetu Saathi is pointing here",
  durationMs = 5000
): boolean {
  if (typeof document === "undefined") return false;

  const target =
    document.getElementById(elementId) ||
    document.querySelector<HTMLElement>(`[data-voqalize-target="${elementId}"]`) ||
    document.querySelector<HTMLElement>(`[data-stage-thing="${elementId}"]`);

  if (!target) return false;

  clearHighlight();

  target.scrollIntoView({ behavior: "smooth", block: "center" });
  target.classList.add("voqalize-spotlight");
  activeEl = target;

  // Create floating arrow badge anchored just above the target
  const badge = document.createElement("div");
  badge.setAttribute("role", "status");
  badge.setAttribute("aria-live", "polite");
  badge.className =
    "pointer-events-none fixed z-50 flex items-center gap-2 rounded-full bg-[#10122B] px-4 py-2 text-xs font-bold text-white shadow-2xl border-2 border-[#FFB000] animate-float-arrow";
  badge.innerHTML = `<span style="color:#FFB000;font-size:14px;line-height:1;">▼</span><span>${escapeHtml(label)}</span>`;
  document.body.appendChild(badge);
  activeBadge = badge;

  const positionBadge = () => {
    if (!activeBadge || !activeEl) return;
    const rect = activeEl.getBoundingClientRect();
    const top = Math.max(12, rect.top - 42);
    const left = Math.min(
      window.innerWidth - 260,
      Math.max(12, rect.left + 12)
    );
    activeBadge.style.top = `${top}px`;
    activeBadge.style.left = `${left}px`;
  };

  // Position immediately and after smooth scroll settles
  positionBadge();
  const scrollPosTimer = setTimeout(positionBadge, 450);
  const scrollPosTimer2 = setTimeout(positionBadge, 900);

  const onScrollOrResize = () => positionBadge();
  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });

  activeTimer = setTimeout(() => {
    clearTimeout(scrollPosTimer);
    clearTimeout(scrollPosTimer2);
    window.removeEventListener("scroll", onScrollOrResize);
    window.removeEventListener("resize", onScrollOrResize);
    clearHighlight();
  }, durationMs);

  return true;
}

export function flashFormField(fieldId: string) {
  if (typeof document === "undefined") return;
  const el =
    document.getElementById(fieldId) ||
    document.querySelector<HTMLElement>(`[name="${fieldId}"]`);
  if (!el) return;

  el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  el.classList.remove("voqalize-field-flash");
  // Force reflow so animation retriggers
  void el.offsetWidth;
  el.classList.add("voqalize-field-flash");
  setTimeout(() => el.classList.remove("voqalize-field-flash"), 1900);
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
