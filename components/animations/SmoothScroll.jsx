"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "./gsapSetup";
import "./SmoothScroll.css";

/**
 * Global Lenis configuration matched to https://wearedirect.co/
 * Confirmed values from reference site:
 * - duration: 2 (anim.dur8)
 * - easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
 * - smoothWheel: true
 * - touchMultiplier: 2
 * - wheelMultiplier: 1
 * - syncTouch: false (smoothTouch: false on reference site)
 * - anchor scrollTo: duration 1.2, same exponential easing
 * Unconfirmed options use Lenis defaults: orientation ("vertical"), infinite (false), autoRaf (false).
 */
export const SMOOTH_SCROLL_CONFIG = {
  lenis: {
    duration: 2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 1,
    touchMultiplier: 2,
    orientation: "vertical",
    infinite: false,
    autoRaf: false,
    respectReducedMotion: true,
  },
  anchor: {
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  },
};

const SmoothScrollContext = createContext({
  getLenis: () => null,
  stop: () => {},
  start: () => {},
  scrollTo: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

function getNavbarOffset() {
  if (typeof window === "undefined") return 0;
  const navbar = document.querySelector(".navbar");
  if (!navbar) return 0;
  return navbar.getBoundingClientRect().height + 16;
}

export default function SmoothScroll({ children }) {
  const pathname = usePathname();
  const lenisRef = useRef(null);
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis = null;
    let tick = null;
    let onScroll = null;

    const destroy = () => {
      if (!lenis) return;
      if (tick) gsap.ticker.remove(tick);
      if (onScroll) lenis.off("scroll", onScroll);
      lenis.destroy();
      lenis = null;
      tick = null;
      onScroll = null;
      lenisRef.current = null;
    };

    const create = () => {
      if (preference.matches || lenisRef.current) return;

      lenis = new Lenis({
        ...SMOOTH_SCROLL_CONFIG.lenis,
        autoRaf: false,
      });

      lenisRef.current = lenis;

      onScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onScroll);

      tick = (time) => {
        lenisRef.current?.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };

    const handlePreferenceChange = () => {
      if (preference.matches) {
        destroy();
      } else {
        create();
      }
    };

    create();
    preference.addEventListener("change", handlePreferenceChange);

    return () => {
      preference.removeEventListener("change", handlePreferenceChange);
      destroy();
    };
  }, []);

  /* Scroll to top or hash target on Next.js route changes, then refresh ScrollTrigger */
  useEffect(() => {
    const isRouteChange = prevPathnameRef.current !== pathname;
    prevPathnameRef.current = pathname;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    ScrollTrigger.clearScrollMemory("manual");

    const hash = window.location.hash;
    let rafA = 0;
    let rafB = 0;

    const scrollToTargetOrTop = () => {
      const lenis = lenisRef.current;

      if (hash) {
        const targetId = decodeURIComponent(hash.slice(1));
        const target = document.getElementById(targetId);
        if (target) {
          if (lenis) {
            lenis.scrollTo(target, {
              immediate: true,
              force: true,
              offset: -getNavbarOffset(),
            });
          } else {
            target.scrollIntoView({ behavior: "auto", block: "start" });
          }
        }
      } else if (isRouteChange) {
        if (lenis) {
          lenis.scrollTo(0, { immediate: true, force: true });
        } else {
          window.scrollTo(0, 0);
        }
      }

      ScrollTrigger.refresh();
    };

    rafA = window.requestAnimationFrame(() => {
      rafB = window.requestAnimationFrame(scrollToTargetOrTop);
    });

    return () => {
      window.cancelAnimationFrame(rafA);
      window.cancelAnimationFrame(rafB);
    };
  }, [pathname]);

  /* Smoothly scroll same-page #anchor links via Lenis */
  useEffect(() => {
    const handleAnchorClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = event.target?.closest?.("a[href]");
      if (!anchor) return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        !url.hash
      ) {
        return;
      }

      const targetId = decodeURIComponent(url.hash.slice(1));
      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();

      if (window.location.hash !== url.hash) {
        window.history.pushState(null, "", url.hash);
      }

      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          duration: SMOOTH_SCROLL_CONFIG.anchor.duration,
          easing: SMOOTH_SCROLL_CONFIG.anchor.easing,
          offset: -getNavbarOffset(),
        });
      } else {
        target.scrollIntoView({ behavior: "auto", block: "start" });
      }
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  const getLenis = useCallback(() => lenisRef.current, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollTo = useCallback((target, options = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration: SMOOTH_SCROLL_CONFIG.anchor.duration,
        easing: SMOOTH_SCROLL_CONFIG.anchor.easing,
        ...options,
      });
    } else if (typeof target === "number") {
      window.scrollTo(0, target);
    } else if (target instanceof Element) {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, []);

  const value = useMemo(
    () => ({ getLenis, stop, start, scrollTo }),
    [getLenis, stop, start, scrollTo],
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
