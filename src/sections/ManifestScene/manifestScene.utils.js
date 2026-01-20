import gsap from "gsap";

import styles from "./ManifestScene.module.css";

export function prefersReducedMotion() {
  return !!window?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}

const getSceneElements = (section) => {
  const title = section.querySelector(`.${styles.title}`);
  const items = gsap.utils.toArray(section.querySelectorAll(`.${styles.item}`));
  return { title, items };
};

const showImmediately = (title, items) => {
  gsap.set([title, ...items], { opacity: 1, y: 0 });
};

const buildTimeline = (section, scrollTriggerDefaults) =>
  gsap.timeline({
    scrollTrigger: {
      trigger: section,
      ...scrollTriggerDefaults,
    },
  });

export const runSceneAnimations = (
  section,
  prefersReduced,
  scrollTriggerDefaults
) => {
  const { title, items } = getSceneElements(section);
  if (!title || items.length === 0) return;

  if (prefersReduced) {
    showImmediately(title, items);
    return;
  }

  const tl = buildTimeline(section, scrollTriggerDefaults);
  tl.fromTo(
    title,
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, ease: "none" },
    0.05
  );
  tl.fromTo(
    items,
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, stagger: 0.06, ease: "none" },
    0.18
  );
  tl.to(items, { opacity: 0.25, y: -10, stagger: 0.02, ease: "none" }, 0.75);
};
