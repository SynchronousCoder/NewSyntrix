import { useLayoutEffect } from "react";
import SplitType from "split-type";
import { gsap } from "./gsapSetup";

const DEFAULT_START_COLOR = "rgb(217, 217, 217)";

/**
 * Shared color-wave reveal matching the "Our Capabilities" heading animation.
 * Splits `titleEl` into word/char spans, sweeps from grey -> peakColor -> finalColor,
 * and reverts the split once complete.
 *
 * @param {HTMLElement} titleEl
 * @param {Object} options
 * @returns {{ play: () => void, timeline: gsap.core.Timeline | null, revert: () => void }}
 */
export function createColorWave(titleEl, options = {}) {
  const {
    secondsPerChar = 0.08,
    peakColor = "#DFFF00",
    finalColor,
    startColor = DEFAULT_START_COLOR,
    triggerMode = "idle",
    scrollStart = "top 85%",
    paused = false,
    onComplete,
  } = options;

  if (!titleEl) {
    return { play: () => {}, timeline: null, revert: () => {} };
  }

  const computedFinalColor =
    finalColor ||
    titleEl.getAttribute("data-final-color") ||
    getComputedStyle(titleEl).color ||
    "#000000";

  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (query.matches) {
    titleEl.style.color = computedFinalColor;
    onComplete?.();
    return { play: () => {}, timeline: null, revert: () => {} };
  }

  let split = null;
  let masterTimeline = null;
  let hasCompleted = false;

  try {
    split = new SplitType(titleEl, {
      types: "words,chars",
      tagName: "span",
    });

    if (split.words) {
      split.words.forEach((word) => {
        word.setAttribute("aria-hidden", "true");
      });
    }

    if (split.chars) {
      split.chars.forEach((char) => {
        char.style.display = "inline-block";
        char.setAttribute("aria-hidden", "true");
      });
    }

    const chars = split.chars;
    if (!chars || chars.length === 0) {
      titleEl.style.color = computedFinalColor;
      onComplete?.();
      return { play: () => {}, timeline: null, revert: () => {} };
    }

    gsap.set(chars, { color: startColor });

    const tlConfig = {
      paused,
      onComplete: () => {
        hasCompleted = true;
        titleEl.style.color = computedFinalColor;
        if (split && split.isSplit) {
          split.revert();
        }
        onComplete?.();
      },
    };

    if (triggerMode === "scroll" && !paused) {
      tlConfig.scrollTrigger = {
        trigger: titleEl,
        start: scrollStart,
        once: true,
      };
    }

    masterTimeline = gsap.timeline(tlConfig);

    chars.forEach((char, index) => {
      const startTime = index * secondsPerChar;

      masterTimeline.to(
        char,
        {
          color: peakColor,
          duration: 0.35,
          ease: "sine.inOut",
        },
        startTime,
      );

      masterTimeline.to(
        char,
        {
          color: computedFinalColor,
          duration: 0.45,
          ease: "sine.inOut",
        },
        startTime + 0.35,
      );
    });
  } catch (err) {
    console.error("ColorWave init error:", err);
    titleEl.style.color = computedFinalColor;
    onComplete?.();
  }

  return {
    play: () => {
      if (!hasCompleted && masterTimeline && masterTimeline.paused()) {
        masterTimeline.play(0);
      }
    },
    timeline: masterTimeline,
    revert: () => {
      if (masterTimeline) {
        masterTimeline.scrollTrigger?.kill();
        masterTimeline.kill();
      }
      if (split && split.isSplit) {
        split.revert();
      }
      titleEl.style.color = computedFinalColor;
    },
  };
}

/**
 * useColorWave hook
 * Extracts the single linear tween moving a wave front across characters.
 * Staggers color from starting grey rgb(217, 217, 217) -> peakColor -> final computed color.
 */
export function useColorWave(titleRef, options = {}) {
  const {
    waveWidth = 4,
    secondsPerChar = 0.08,
    triggerMode = "idle",
    scrollStart = "top 85%",
    peakColor = "#DFFF00",
    onComplete,
  } = options;

  useLayoutEffect(() => {
    const titleEl = titleRef.current;
    if (!titleEl) return;

    let controller = null;
    let isCancelled = false;

    const setupAndPlay = () => {
      if (isCancelled) return;
      controller = createColorWave(titleEl, {
        waveWidth,
        secondsPerChar,
        triggerMode,
        scrollStart,
        peakColor,
        onComplete,
      });
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(setupAndPlay);
    } else {
      setupAndPlay();
    }

    return () => {
      isCancelled = true;
      controller?.revert();
    };
  }, [titleRef, waveWidth, secondsPerChar, triggerMode, scrollStart, peakColor, onComplete]);
}
