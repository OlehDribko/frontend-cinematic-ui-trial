import SplitType from "split-type";
import { useLayoutEffect, useRef } from "react";

import styles from "./IntroScene.module.css";

const SPLIT_OPTIONS = { types: "lines,words" };

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function IntroScene() {
  const headlineRef = useRef(null);

  useLayoutEffect(() => {
    const headline = headlineRef.current;
    if (!headline) return;

    const split = prefersReducedMotion()
      ? null
      : new SplitType(headline, SPLIT_OPTIONS);

    return () => {
      split?.revert();
    };
  }, []);

  return (
    <section id="top" className={styles.section}>
      <div className={styles.content}>
        <p className={styles.eyebrow}>Zero Limits / Scroll Experience</p>

        <h1 ref={headlineRef} className={styles.headline}>
          IMMERSIVE
          <br />
          CINEMATIC UI
        </h1>

        <p className={styles.sub}>
          Scroll-synced transitions, pinned scenes, and a cinematic replacement for 3D using layered imagery.
        </p>

        <div className={styles.hint} aria-hidden="true">
          Scroll
        </div>
      </div>
    </section>
  );
}


