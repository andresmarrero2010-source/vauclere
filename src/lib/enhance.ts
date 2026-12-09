/**
 * Small progressive enhancements that work on plain markup, so the React page and
 * the plain-HTML build (src/html/app.js mirrors this file) behave the same.
 */

/** Marks the header link of the section being read and slides the gold rule under it. */
export function initScrollSpy(): () => void {
  const list = document.querySelector<HTMLElement>("[data-scrollspy]");
  if (!list) return () => {};
  const indicator = list.querySelector<HTMLElement>(".nav-indicator");
  const links = Array.from(list.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
  let frame = 0;

  const update = () => {
    frame = 0;
    const line = window.innerHeight * 0.35;
    let active = -1;
    targets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top <= line) active = i;
    });
    // Past the end of the last tracked section (booking, footer): nothing is current.
    if (active >= 0 && targets[active]!.getBoundingClientRect().bottom < line) active = -1;

    links.forEach((a, i) => {
      if (i === active) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    if (!indicator) return;
    if (active < 0) {
      indicator.style.opacity = "0";
      return;
    }
    const box = list.getBoundingClientRect();
    const link = links[active].getBoundingClientRect();
    indicator.style.transform = `translateX(${link.left - box.left}px) scaleX(${link.width})`;
    indicator.style.opacity = "1";
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}

/** Reveals [data-reveal] photos once as they enter the viewport (skipped with reduced motion). */
export function initReveal(): () => void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return () => {};
  const root = document.documentElement;
  root.classList.add("js-reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute("data-revealed", "");
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    root.classList.remove("js-reveal");
  };
}
