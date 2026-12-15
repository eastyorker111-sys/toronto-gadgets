"use client";
// Home page motion (magazine design). Markup is rendered on the server and fully readable without
// JavaScript; this only adds movement. Uses GSAP (free "no charge" licence, incl. ScrollTrigger and
// SplitText) and Lenis (MIT) smooth scrolling. Nothing runs for visitors who prefer reduced motion.
import { useEffect } from "react";

export default function HomeMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    let alive = true;
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }] = await Promise.all([
        import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText"), import("lenis"),
      ]);
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const root = document.querySelector<HTMLElement>(".mag");
      if (!root) return;
      root.classList.add("gs");
      const lenis = new Lenis({ lerp: 0.09 });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const ctx = gsap.context(() => {
        /* Hero: letters rise into place, products drop in turning */
        const split = new SplitText(".mag-hero h1 .ln>span", { type: "words,chars", wordsClass: "hw", charsClass: "char" });
        gsap.timeline({ defaults: { ease: "expo.out" } })
          .from(split.chars, { yPercent: 115, rotate: 8, duration: 1.2, stagger: 0.025 })
          .from(".mag-hero .lead", { y: 30, opacity: 0, duration: 1 }, "-=.8")
          .from(".mag-hero .acts>*", { y: 24, opacity: 0, stagger: 0.08, duration: 0.9 }, "-=.7")
          .from(".mag-hero .meta>div", { y: 20, opacity: 0, stagger: 0.08, duration: 0.8 }, "-=.6")
          .from(".fl img", { y: -160, opacity: 0, rotationY: 180, scale: 0.6, stagger: 0.12, duration: 1.6 }, 0.3)
          .from(".fl em", { scale: 0, opacity: 0, stagger: 0.08, duration: 0.7, ease: "back.out(2.5)" }, "-=.8");
        gsap.utils.toArray<HTMLElement>(".fl").forEach((el, i) => {
          el.addEventListener("pointerenter", () => gsap.fromTo(el.querySelector("img"), { rotationY: 0 }, { rotationY: 360, duration: 1.3, ease: "expo.out" }));
          gsap.to(el, { y: -(60 + i * 30), ease: "none", scrollTrigger: { trigger: ".mag-hero", start: "top top", end: "bottom top", scrub: true } });
        });
        gsap.to(".mag-hero h1", { y: -80, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".mag-hero", start: "top top", end: "bottom top", scrub: true } });

        /* Department rows slide in */
        gsap.utils.toArray<HTMLElement>(".mag-index a").forEach((a) => {
          gsap.from(a.querySelector("h3"), { xPercent: -8, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: a, start: "top 88%" } });
          gsap.from(a.querySelectorAll("small,.pr"), { x: 40, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: a, start: "top 88%" } });
        });

        /* How we test: section pins while the sentence lights up word by word and the checklist ticks */
        const wordsEl = document.querySelector<HTMLElement>(".mag-story .words");
        if (wordsEl) {
          const ws = new SplitText(wordsEl, { type: "words", wordsClass: "w" }).words as HTMLElement[];
          const ts = gsap.utils.toArray<HTMLElement>(".mag-story .tests li");
          ts.forEach((t) => t.classList.remove("ok"));
          const wide = matchMedia("(min-width: 961px)").matches;
          ScrollTrigger.create({
            trigger: ".mag-story", start: wide ? "top top" : "top 70%", end: wide ? "+=900" : "bottom 40%", pin: wide, scrub: true,
            onUpdate: (s) => {
              const n = Math.round(s.progress * ws.length);
              ws.forEach((w, i) => w.classList.toggle("lit", i < n));
              const m = Math.round(s.progress * ts.length);
              ts.forEach((t, i) => t.classList.toggle("ok", i < m));
            },
          });
        }

        /* Big titles and picks */
        gsap.utils.toArray<HTMLElement>(".mag .big").forEach((h) => {
          const s2 = new SplitText(h, { type: "lines,words", linesClass: "mline" });
          gsap.from(s2.words, { yPercent: 110, duration: 1.1, stagger: 0.04, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 85%" } });
        });
        gsap.from(".pick", { y: 120, rotate: (i: number) => (i % 2 ? 8 : -8), opacity: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".picks", start: "top 80%" } });
        gsap.from(".mag-spread li", { xPercent: 20, opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".mag-spread", start: "top 70%" } });
        gsap.from(".mag-spread h2", { yPercent: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".mag-spread", start: "top 70%" } });
        gsap.utils.toArray<HTMLElement>(".nums [data-n]").forEach((b) => {
          const n = Number(b.dataset.n); const o = { v: 0 };
          gsap.to(o, { v: n, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: b, start: "top 90%" }, onUpdate: () => { b.textContent = String(Math.round(o.v)); } });
        });
      }, root);

      /* Hero products follow the pointer a little (depth) */
      const fls = Array.from(document.querySelectorAll<HTMLElement>(".fl"));
      const onMove = (e: PointerEvent) => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        fls.forEach((el) => { const d = Number(el.dataset.depth) || 10; el.style.translate = `${-x * d}px ${-y * d}px`; });
      };
      addEventListener("pointermove", onMove);

      /* Department rows: a floating product photo follows the cursor */
      const cur = document.querySelector<HTMLElement>(".mag-cursor");
      const cimg = cur?.querySelector("img");
      let cx = 0, cy = 0, tx = 0, ty = 0, raf = 0;
      const rows = Array.from(document.querySelectorAll<HTMLAnchorElement>(".mag-index a"));
      const enter = (a: HTMLAnchorElement) => () => { if (cimg) cimg.src = `/tg-cut/${a.dataset.cut}.webp`; cur?.classList.add("on"); };
      const leave = () => cur?.classList.remove("on");
      const handlers = rows.map((a) => { const h = enter(a); a.addEventListener("pointerenter", h); a.addEventListener("pointerleave", leave); return h; });
      const track = (e: PointerEvent) => { tx = e.clientX + 150; ty = e.clientY; };
      addEventListener("pointermove", track);
      const follow = () => { cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14; if (cur) { cur.style.left = `${cx}px`; cur.style.top = `${cy}px`; } raf = requestAnimationFrame(follow); };
      raf = requestAnimationFrame(follow);

      cleanup = () => {
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
        removeEventListener("pointermove", onMove);
        removeEventListener("pointermove", track);
        rows.forEach((a, i) => { a.removeEventListener("pointerenter", handlers[i]); a.removeEventListener("pointerleave", leave); });
        cancelAnimationFrame(raf);
        root.classList.remove("gs");
      };
    })();
    return () => { alive = false; cleanup(); };
  }, []);
  return null;
}
