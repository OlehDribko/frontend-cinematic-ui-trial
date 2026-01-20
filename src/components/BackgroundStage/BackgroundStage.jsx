import { memo, useLayoutEffect, useRef } from "react";

import styles from "./BackgroundStage.module.css";
import {
  clamp01,
  getMaxScroll,
  getScrollY,
  preloadImage,
  smoothstep,
} from "../../utils/backgroundStage";

const FRAMES = [
  { key: "closed", src: "/media/closed-door.png" },
  { key: "open", src: "/media/open-door.png" },
  { key: "inside", src: "/media/inside.png" },
];

function BackgroundStage() {
  const rootRef = useRef(null);
  const stageRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const docEl = document.documentElement;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cancelled = false;
    let cleanup = null;
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;
    let maxScroll = getMaxScroll(docEl, viewportHeight);

    const preloadFrames = () =>
      Promise.all(FRAMES.map((frame) => preloadImage(frame.src)));

    const getSceneElements = () => {
      const frameEls = Array.from(stage.querySelectorAll("[data-frame]"));
      const images = frameEls.map((frameEl) => frameEl.querySelector("img"));
      if (
        frameEls.length < 3 ||
        !images[0] ||
        !images[1] ||
        !images[2]
      ) {
        return null;
      }

      return { frameEls, images };
    };

    const initSceneStyles = (frameEls, images) => {
      frameEls.forEach((frameEl) => {
        frameEl.style.opacity = "0";
        frameEl.style.transform = "translateZ(0)";
      });
      frameEls[0].style.opacity = "1";
      stage.style.transform = "translate3d(0px, 0px, 0px)";

      images.forEach((img) => {
        img.style.transformOrigin = "50% 50%";
        img.style.transform = "translateZ(0) scale(1)";
      });
    };

    const setupParallax = (hasFinePointer) => {
      if (!hasFinePointer) return () => {};

      let parallaxRafId = 0;
      let targetPointerX = 0;
      let targetPointerY = 0;
      let currentPointerX = 0;
      let currentPointerY = 0;

      const applyMouseParallax = () => {
        currentPointerX += (targetPointerX - currentPointerX) * 0.08;
        currentPointerY += (targetPointerY - currentPointerY) * 0.08;

        const parallaxStrengthPx = 22;
        const translateX = -currentPointerX * parallaxStrengthPx;
        const translateY = -currentPointerY * parallaxStrengthPx;
        stage.style.transform = `translate3d(${translateX}px, ${translateY}px, 0)`;

        parallaxRafId = requestAnimationFrame(applyMouseParallax);
      };

      const onPointerMove = (event) => {
        if (event.pointerType && event.pointerType !== "mouse") return;
        const normalizedX = (event.clientX / viewportWidth) * 2 - 1;
        const normalizedY = (event.clientY / viewportHeight) * 2 - 1;
        targetPointerX = Math.max(-1, Math.min(1, normalizedX));
        targetPointerY = Math.max(-1, Math.min(1, normalizedY));
      };

      const onPointerLeave = () => {
        targetPointerX = 0;
        targetPointerY = 0;
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave, {
        passive: true,
      });
      parallaxRafId = requestAnimationFrame(applyMouseParallax);

      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
        if (parallaxRafId) cancelAnimationFrame(parallaxRafId);
      };
    };

    const setupScrollEffects = (frameEls, images) => {
      const firstSwitchAt = 0.33;
      const secondSwitchAt = 0.66;
      const crossfadeWidth = 0.06;

      const update = () => {
        const y = getScrollY(docEl);
        const p = clamp01(y / maxScroll);

        const firstBlend = smoothstep(
          firstSwitchAt - crossfadeWidth,
          firstSwitchAt + crossfadeWidth,
          p
        );
        const secondBlend = smoothstep(
          secondSwitchAt - crossfadeWidth,
          secondSwitchAt + crossfadeWidth,
          p
        );

        const opacityFirst = 1 - firstBlend;
        const opacitySecond = firstBlend * (1 - secondBlend);
        const opacityThird = secondBlend;

        frameEls[0].style.opacity = String(opacityFirst);
        frameEls[1].style.opacity = String(opacitySecond);
        frameEls[2].style.opacity = String(opacityThird);

        const firstZoomProgress = clamp01(p / firstSwitchAt);
        const secondZoomProgress = clamp01(
          (p - firstSwitchAt) /
            Math.max(0.001, secondSwitchAt - firstSwitchAt)
        );
        const thirdZoomProgress = clamp01(
          (p - secondSwitchAt) / Math.max(0.001, 1 - secondSwitchAt)
        );

        const zoomFirst = 1 + smoothstep(0, 1, firstZoomProgress) * 0.08;
        const zoomSecond = 1 + smoothstep(0, 1, secondZoomProgress) * 0.07;
        const zoomThird = 1 + smoothstep(0, 1, thirdZoomProgress) * 0.06;

        images[0].style.transform = `translateZ(0) scale(${zoomFirst})`;
        images[1].style.transform = `translateZ(0) scale(${zoomSecond})`;
        images[2].style.transform = `translateZ(0) scale(${zoomThird})`;
      };

      let scrollRafId = 0;
      const scheduleUpdate = () => {
        if (scrollRafId) return;
        scrollRafId = requestAnimationFrame(() => {
          scrollRafId = 0;
          update();
        });
      };

      const onResize = () => {
        viewportWidth = window.innerWidth;
        viewportHeight = window.innerHeight;
        maxScroll = getMaxScroll(docEl, viewportHeight);
        scheduleUpdate();
      };

      window.addEventListener("scroll", scheduleUpdate, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
      update();

      return () => {
        window.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("resize", onResize);
        if (scrollRafId) cancelAnimationFrame(scrollRafId);
      };
    };

    const run = async () => {
      await preloadFrames();
      if (cancelled) return;

      const scene = getSceneElements();
      if (!scene) return;

      initSceneStyles(scene.frameEls, scene.images);
      if (prefersReduced) return;

      const hasFinePointer =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(pointer: fine)").matches;

      const cleanupParallax = setupParallax(hasFinePointer);
      const cleanupScroll = setupScrollEffects(scene.frameEls, scene.images);

      cleanup = () => {
        cleanupScroll();
        cleanupParallax();
      };
    };

    run();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      <div ref={stageRef} className={styles.stage}>
        {FRAMES.map((frame) => (
          <div key={frame.key} className={styles.frame} data-frame={frame.key}>
            <img
              className={styles.img}
              src={frame.src}
              alt=""
              decoding="async"
              loading="eager"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(BackgroundStage);


