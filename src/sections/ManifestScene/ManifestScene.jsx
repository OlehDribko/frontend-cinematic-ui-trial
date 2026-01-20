import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

import styles from "./ManifestScene.module.css";
import {
  prefersReducedMotion,
  runSceneAnimations,
} from "./manifestScene.utils";

gsap.registerPlugin(ScrollTrigger);

export default function ManifestScene() {
  const sectionRef = useRef(null);
  const scrollTriggerDefaults = useMemo(
    () => ({
      start: "top top",
      end: "+=220%",
      scrub: true,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    }),
    []
  );
  const setupScene = useCallback(
    (section, prefersReduced) => {
      runSceneAnimations(section, prefersReduced, scrollTriggerDefaults);
    },
    [scrollTriggerDefaults]
  );

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      setupScene(section, prefersReduced);
    }, section);

    return () => ctx.revert();
  }, [setupScene]);

  return (
    <section id="manifest" ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        <p className={styles.kicker}>Sequence 01</p>
        <h2 className={styles.title}>Scroll is the timeline.</h2>

        <div className={styles.list} role="list">
          <div className={styles.item} role="listitem">
            Pin scenes to control focus.
          </div>
          <div className={styles.item} role="listitem">
            Scrub transitions for precision.
          </div>
          <div className={styles.item} role="listitem">
            Replace 3D with cinematic depth illusions.
          </div>
          <div className={styles.item} role="listitem">
            Keep transforms GPU-friendly.
          </div>
          <div className={styles.item} role="listitem">
            Respect reduced motion.
          </div>
        </div>
      </div>
    </section>
  );
}


