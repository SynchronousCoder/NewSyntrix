"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { gsap, useGSAP } from "../../animations/gsapSetup";
import "./AnimatedButton.css";

export const DEFAULT_ANIMATED_BUTTON_COLORS = [
  "#6994F5",
  "#DB57EE",
  "#39F77E",
  "#FFD62E",
  "#FF7046",
];

export const ANIMATED_BUTTON_CONFIG = {
  colors: {
    bgDefault: "#dedede",
    bgHover: "#000000",
    textDefault: "#000000",
    textHover: "#ffffff",
    circleDefault: "#000000",
    iconDefault: "#ffffff",
    iconHover: "#000000",
  },
  arrow: {
    defaultAngle: 45,
    hoverAngle: -90,
    inDuration: 0.42,
    outDuration: 0.36,
    ease: "power3.out",
  },
  surface: {
    inDuration: 0.3,
    outDuration: 0.28,
    ease: "power2.out",
  },
  reveal: {
    sweepDuration: 0.72,
    charDuration: 0.14,
    charOffsetY: 3,
    ease: "none",
    charEase: "power1.out",
    shineStartXPercent: -120,
    shineEndXPercent: 240,
    shineSkewX: -22,
    restoreDuration: 0.16,
    restoreEase: "power2.out",
  },
};

function isInternalHref(href) {
  return typeof href === "string" && href.startsWith("/") && !href.startsWith("//");
}

function isFocusVisible(element) {
  if (!element) return false;
  try {
    return element.matches(":focus-visible");
  } catch {
    return false;
  }
}

export default function AnimatedButton({
  label,
  href,
  onClick,
  colors = DEFAULT_ANIMATED_BUTTON_COLORS,
  variant = "default",
  className = "",
  size = "md",
  ariaLabel,
  type = "button",
  disabled = false,
  target,
  rel,
}) {
  const rootRef = useRef(null);
  const boxRef = useRef(null);
  const shineRef = useRef(null);
  const charsContainerRef = useRef(null);
  const circleRef = useRef(null);
  const arrowRef = useRef(null);
  const gsapContextRef = useRef(null);
  const timelineRef = useRef(null);
  const lastColorIndexRef = useRef(-1);
  const reducedMotionRef = useRef(false);

  const isHoveredRef = useRef(false);
  const isFocusVisibleRef = useRef(false);
  const isTouchPressedRef = useRef(false);
  const isActiveRef = useRef(false);

  const chars = useMemo(() => Array.from(label || ""), [label]);

  const getCharElements = () =>
    charsContainerRef.current ? Array.from(charsContainerRef.current.children) : [];

  const getThemeColors = () => {
    const rootEl = rootRef.current;
    const defaults = ANIMATED_BUTTON_CONFIG.colors;
    if (!rootEl || typeof window === "undefined") return defaults;

    const styles = getComputedStyle(rootEl);
    const readVar = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;

    return {
      bgDefault: readVar("--ab-bg-default", defaults.bgDefault),
      bgHover: readVar("--ab-bg-hover", defaults.bgHover),
      textDefault: readVar("--ab-text-default", defaults.textDefault),
      textHover: readVar("--ab-text-hover", defaults.textHover),
      circleDefault: readVar("--ab-circle-bg-default", defaults.circleDefault),
      iconDefault: readVar("--ab-icon-default", defaults.iconDefault),
      iconHover: readVar("--ab-icon-hover", defaults.iconHover),
    };
  };

  const pickNextAccentColor = () => {
    const palette =
      Array.isArray(colors) && colors.length > 0
        ? colors
        : DEFAULT_ANIMATED_BUTTON_COLORS;

    if (palette.length === 1) {
      lastColorIndexRef.current = 0;
      return palette[0];
    }

    const candidates = [];
    for (let i = 0; i < palette.length; i += 1) {
      if (i !== lastColorIndexRef.current) {
        candidates.push(i);
      }
    }

    const chosenIndex =
      candidates[Math.floor(Math.random() * candidates.length)];
    lastColorIndexRef.current = chosenIndex;
    return palette[chosenIndex];
  };

  const killRunningAnimations = () => {
    timelineRef.current?.kill();
    timelineRef.current = null;

    const targets = [
      boxRef.current,
      shineRef.current,
      circleRef.current,
      arrowRef.current,
      ...getCharElements(),
    ].filter(Boolean);

    if (targets.length > 0) {
      gsap.killTweensOf(targets);
    }
  };

  useGSAP(
    (self) => {
      gsapContextRef.current = self;
      const arrowEl = arrowRef.current;
      const shineEl = shineRef.current;
      const charEls = getCharElements();
      const { arrow, reveal } = ANIMATED_BUTTON_CONFIG;

      if (arrowEl) {
        gsap.set(arrowEl, {
          rotation: arrow.defaultAngle,
          transformOrigin: "50% 50%",
        });
      }
      if (shineEl) {
        gsap.set(shineEl, {
          xPercent: reveal.shineStartXPercent,
          skewX: reveal.shineSkewX,
          opacity: 0,
        });
      }
      if (charEls.length > 0) {
        gsap.set(charEls, { opacity: 1, y: 0 });
      }

      return () => {
        timelineRef.current?.kill();
        timelineRef.current = null;
        gsapContextRef.current = null;
      };
    },
    { scope: rootRef, dependencies: [label, variant], revertOnUpdate: true },
  );

  const runInContext = (fn) => {
    if (gsapContextRef.current) {
      gsapContextRef.current.add(fn);
    } else {
      fn();
    }
  };

  const animateIn = () => {
    runInContext(() => {
      const boxEl = boxRef.current;
      const shineEl = shineRef.current;
      const circleEl = circleRef.current;
      const arrowEl = arrowRef.current;
      const charEls = getCharElements();
      if (!boxEl || !circleEl || !arrowEl) return;

      killRunningAnimations();

      const accentColor = pickNextAccentColor();
      const theme = getThemeColors();
      const { surface, arrow, reveal } = ANIMATED_BUTTON_CONFIG;

      if (reducedMotionRef.current) {
        gsap.set(boxEl, {
          backgroundColor: theme.bgHover,
          color: theme.textHover,
        });
        gsap.set(circleEl, {
          backgroundColor: accentColor,
          color: theme.iconHover,
        });
        gsap.set(arrowEl, {
          rotation: arrow.defaultAngle,
          transformOrigin: "50% 50%",
        });
        if (shineEl) {
          gsap.set(shineEl, {
            xPercent: reveal.shineStartXPercent,
            skewX: reveal.shineSkewX,
            opacity: 0,
          });
        }
        if (charEls.length > 0) {
          gsap.set(charEls, { opacity: 1, y: 0 });
        }
        return;
      }

      // Hide current text immediately on hover enter so shine and writing start in lockstep
      if (charEls.length > 0) {
        gsap.set(charEls, { opacity: 0, y: reveal.charOffsetY });
      }

      const tl = gsap.timeline();

      tl.to(
        boxEl,
        {
          backgroundColor: theme.bgHover,
          color: theme.textHover,
          duration: surface.inDuration,
          ease: surface.ease,
        },
        0,
      )
        .to(
          circleEl,
          {
            backgroundColor: accentColor,
            color: theme.iconHover,
            duration: surface.inDuration,
            ease: surface.ease,
          },
          0,
        )
        .to(
          arrowEl,
          {
            rotation: arrow.hoverAngle,
            transformOrigin: "50% 50%",
            duration: arrow.inDuration,
            ease: arrow.ease,
            overwrite: "auto",
          },
          0,
        );

      // Drive shine sweep linearly and letters with uniform spacing over the same duration
      if (shineEl) {
        tl.fromTo(
          shineEl,
          {
            xPercent: reveal.shineStartXPercent,
            skewX: reveal.shineSkewX,
            opacity: 1,
          },
          {
            xPercent: reveal.shineEndXPercent,
            skewX: reveal.shineSkewX,
            opacity: 1,
            duration: reveal.sweepDuration,
            ease: reveal.ease,
            onComplete: () => {
              gsap.set(shineEl, { opacity: 0 });
            },
          },
          0,
        );
      }

      if (charEls.length > 0) {
        const staggerSpan = Math.max(0, reveal.sweepDuration - reveal.charDuration);
        const each = charEls.length > 1 ? staggerSpan / (charEls.length - 1) : 0;
        const singleCharStart = charEls.length === 1 ? staggerSpan : 0;

        tl.to(
          charEls,
          {
            opacity: 1,
            y: 0,
            duration: reveal.charDuration,
            ease: reveal.charEase,
            stagger:
              charEls.length > 1
                ? {
                    each,
                    from: "start",
                    ease: "none",
                  }
                : 0,
          },
          singleCharStart,
        );
      }

      timelineRef.current = tl;
    });
  };

  const animateOut = () => {
    runInContext(() => {
      const boxEl = boxRef.current;
      const shineEl = shineRef.current;
      const circleEl = circleRef.current;
      const arrowEl = arrowRef.current;
      const charEls = getCharElements();
      if (!boxEl || !circleEl || !arrowEl) return;

      killRunningAnimations();

      const theme = getThemeColors();
      const { surface, arrow, reveal } = ANIMATED_BUTTON_CONFIG;

      if (shineEl) {
        gsap.set(shineEl, {
          xPercent: reveal.shineStartXPercent,
          skewX: reveal.shineSkewX,
          opacity: 0,
        });
      }

      if (reducedMotionRef.current) {
        gsap.set(boxEl, { clearProps: "backgroundColor,color" });
        gsap.set(circleEl, { clearProps: "backgroundColor,color" });
        gsap.set(arrowEl, {
          rotation: arrow.defaultAngle,
          transformOrigin: "50% 50%",
        });
        if (charEls.length > 0) {
          gsap.set(charEls, { opacity: 1, y: 0 });
        }
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(boxEl, { clearProps: "backgroundColor,color" });
          gsap.set(circleEl, { clearProps: "backgroundColor,color" });
        },
      });

      tl.to(
        boxEl,
        {
          backgroundColor: theme.bgDefault,
          color: theme.textDefault,
          duration: surface.outDuration,
          ease: surface.ease,
        },
        0,
      )
        .to(
          circleEl,
          {
            backgroundColor: theme.circleDefault,
            color: theme.iconDefault,
            duration: surface.outDuration,
            ease: surface.ease,
          },
          0,
        )
        .to(
          arrowEl,
          {
            rotation: arrow.defaultAngle,
            transformOrigin: "50% 50%",
            duration: arrow.outDuration,
            ease: arrow.ease,
            overwrite: "auto",
          },
          0,
        );

      if (charEls.length > 0) {
        tl.to(
          charEls,
          {
            opacity: 1,
            y: 0,
            duration: reveal.restoreDuration,
            ease: reveal.restoreEase,
          },
          0,
        );
      }

      timelineRef.current = tl;
    });
  };

  const syncActiveState = () => {
    const nextActive =
      isHoveredRef.current ||
      isFocusVisibleRef.current ||
      isTouchPressedRef.current;

    if (nextActive === isActiveRef.current) return;
    isActiveRef.current = nextActive;

    if (nextActive) {
      animateIn();
    } else {
      animateOut();
    }
  };

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      reducedMotionRef.current = query.matches;
      if (query.matches) {
        timelineRef.current?.kill();
        timelineRef.current = null;
        if (arrowRef.current) {
          gsap.set(arrowRef.current, {
            rotation: ANIMATED_BUTTON_CONFIG.arrow.defaultAngle,
            transformOrigin: "50% 50%",
          });
        }
        if (shineRef.current) {
          gsap.set(shineRef.current, {
            xPercent: ANIMATED_BUTTON_CONFIG.reveal.shineStartXPercent,
            skewX: ANIMATED_BUTTON_CONFIG.reveal.shineSkewX,
            opacity: 0,
          });
        }
        const charEls = charsContainerRef.current
          ? Array.from(charsContainerRef.current.children)
          : [];
        if (charEls.length > 0) {
          gsap.set(charEls, { opacity: 1, y: 0 });
        }
      }
    };

    updatePreference();
    query.addEventListener("change", updatePreference);
    return () => query.removeEventListener("change", updatePreference);
  }, []);

  const handlePointerEnter = (event) => {
    if (disabled || event.pointerType === "touch") return;
    isHoveredRef.current = true;
    syncActiveState();
  };

  const handlePointerLeave = (event) => {
    if (event.pointerType === "touch") return;
    isHoveredRef.current = false;
    syncActiveState();
  };

  const handlePointerDown = (event) => {
    if (disabled || event.pointerType !== "touch") return;
    isTouchPressedRef.current = true;
    syncActiveState();
  };

  const handlePointerUpOrCancel = (event) => {
    if (event.pointerType !== "touch") return;
    isTouchPressedRef.current = false;
    syncActiveState();
  };

  const handleFocus = (event) => {
    if (disabled) return;
    isFocusVisibleRef.current = isFocusVisible(event.currentTarget);
    syncActiveState();
  };

  const handleBlur = () => {
    isFocusVisibleRef.current = false;
    isTouchPressedRef.current = false;
    syncActiveState();
  };

  const classes = ["animated-button", className].filter(Boolean).join(" ");
  const resolvedAriaLabel = ariaLabel || label;

  const content = (
    <>
      <span className="animated-button__sr-only">{label}</span>
      <span ref={boxRef} className="animated-button__box" aria-hidden="true">
        <span ref={shineRef} className="animated-button__shine" />
        <span className="animated-button__text">
          <span className="animated-button__sizer">
            {chars.map((char, index) => (
              <span className="animated-button__char" key={`sizer-${index}`}>
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </span>
          <span ref={charsContainerRef} className="animated-button__chars">
            {chars.map((char, index) => (
              <span key={`char-${index}`} className="animated-button__char">
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </span>
        </span>
      </span>

      <span ref={circleRef} className="animated-button__circle" aria-hidden="true">
        <span className="animated-button__icon-ring">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            focusable="false"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9.25" />
          </svg>
        </span>
        <span ref={arrowRef} className="animated-button__arrow">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
            aria-hidden="true"
          >
            <path d="M12 15.75V8.25" />
            <path d="M8.75 11.5 12 8.25l3.25 3.25" />
          </svg>
        </span>
      </span>
    </>
  );

  const interactiveProps = {
    ref: rootRef,
    className: classes,
    "data-variant": variant,
    "data-size": size,
    "aria-label": resolvedAriaLabel,
    onPointerEnter: handlePointerEnter,
    onPointerLeave: handlePointerLeave,
    onPointerDown: handlePointerDown,
    onPointerUp: handlePointerUpOrCancel,
    onPointerCancel: handlePointerUpOrCancel,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onClick,
  };

  if (href) {
    if (isInternalHref(href)) {
      return (
        <Link href={href} {...interactiveProps}>
          {content}
        </Link>
      );
    }

    return (
      <a
        href={href}
        target={target}
        rel={rel || (target === "_blank" ? "noopener noreferrer" : undefined)}
        {...interactiveProps}
      >
        {content}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} {...interactiveProps}>
      {content}
    </button>
  );
}
