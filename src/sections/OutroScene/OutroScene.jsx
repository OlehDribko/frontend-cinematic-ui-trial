import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

import styles from "./OutroScene.module.css";

gsap.registerPlugin(ScrollTrigger);

export default function OutroScene() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const ctx = gsap.context(() => {
      const card = section.querySelector(`.${styles.card}`);
      if (!card) return;

      if (prefersReduced) {
        gsap.set(card, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        card,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            end: "top 30%",
            scrub: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <footer id="outro" ref={sectionRef} className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.card}>
          <p className={styles.kicker}>Credits</p>
          <h2 className={styles.title}>Cinematic UI — scroll-driven.</h2>
          <p className={styles.text}>
            Built with React + Vite, GSAP ScrollTrigger, Lenis, and layered imagery replacing 3D.
          </p>

          <div className={styles.row}>
            <a className={styles.cta} href="#top">
              Back to top
            </a>
            <span className={styles.meta}>© {new Date().getFullYear()} — Trial Task</span>
          </div>
        </div>
      </div>
    </footer>
  );
}


