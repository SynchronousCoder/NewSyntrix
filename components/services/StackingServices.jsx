"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../animations/gsapSetup";
import { createColorWave } from "../animations/useColorWave";
import "./StackingServices.css";

/**
 * Palette config for Services stacking panels:
 * - peakColor + ctaBg use the button palette (#FF7046, #FFD62E, #DB57EE, #39F77E, #6994F5)
 * - titleColor settles to #111111 (site black text, matching "Our Capabilities")
 */
export const SERVICE_COLOR_MAP = {
  orange: {
    peakColor: "#FF7046",
    titleColor: "#111111",
    ctaBg: "#ff7046",
  },
  yellow: {
    peakColor: "#FFD62E",
    titleColor: "#111111",
    ctaBg: "#ffd62e",
  },
  purple: {
    peakColor: "#DB57EE",
    titleColor: "#111111",
    ctaBg: "#db57ee",
  },
  green: {
    peakColor: "#39F77E",
    titleColor: "#111111",
    ctaBg: "#38f87b",
  },
  blue: {
    peakColor: "#6994F5",
    titleColor: "#111111",
    ctaBg: "#6994f5",
  },
};

export const STACKING_SERVICES_CONFIG = {
  scrub: 0.65,
  revealSecondsPerChar: 0.08,
};

export default function StackingServices({ services }) {
  const rootRef = useRef(null);
  const stageRef = useRef(null);

  useGSAP(
    () => {
      const stageEl = stageRef.current;
      if (!stageEl) return;

      const panels = Array.from(
        stageEl.querySelectorAll(".stacking-services__panel"),
      );
      if (panels.length === 0) return;

      const titles = panels.map((panel) =>
        panel.querySelector(".stacking-services__title"),
      );

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let isCancelled = false;
        const controllers = [];
        const played = new Array(panels.length).fill(false);

        const playTitleOnce = (index) => {
          if (played[index]) return;
          played[index] = true;
          controllers[index]?.play();
        };

        panels.forEach((panel, index) => {
          gsap.set(panel, { yPercent: index === 0 ? 0 : 100 });
        });

        const stackTl = gsap.timeline({
          scrollTrigger: {
            trigger: stageEl,
            start: "top top",
            end: () => `+=${Math.max(1, panels.length - 1) * stageEl.offsetHeight}`,
            pin: true,
            pinSpacing: true,
            scrub: STACKING_SERVICES_CONFIG.scrub,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const segments = Math.max(1, panels.length - 1);
              const nextActive = Math.min(
                panels.length - 1,
                Math.floor(self.progress * segments + 0.35),
              );
              playTitleOnce(nextActive);
            },
          },
        });

        for (let i = 1; i < panels.length; i += 1) {
          stackTl.fromTo(
            panels[i],
            { yPercent: 100 },
            { yPercent: 0, ease: "none", duration: 1 },
            i - 1,
          );
        }

        const firstTitleTrigger = ScrollTrigger.create({
          trigger: stageEl,
          start: "top 85%",
          once: true,
          invalidateOnRefresh: true,
          onEnter: () => playTitleOnce(0),
        });

        const setupReveals = () => {
          if (isCancelled) return;
          titles.forEach((titleEl, index) => {
            if (!titleEl) return;
            const service = services[index];
            const palette =
              SERVICE_COLOR_MAP[service?.color] || SERVICE_COLOR_MAP.orange;

            controllers[index] = createColorWave(titleEl, {
              secondsPerChar: STACKING_SERVICES_CONFIG.revealSecondsPerChar,
              peakColor: palette.peakColor,
              finalColor: palette.titleColor,
              paused: true,
            });
          });

          if (firstTitleTrigger.progress > 0 || played[0]) {
            playTitleOnce(0);
          }
        };

        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(setupReveals);
        } else {
          setupReveals();
        }

        return () => {
          isCancelled = true;
          firstTitleTrigger.kill();
          stackTl.scrollTrigger?.kill();
          stackTl.kill();
          controllers.forEach((c) => c?.revert());
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        panels.forEach((panel, index) => {
          gsap.set(panel, { clearProps: "transform" });
          const titleEl = titles[index];
          const service = services[index];
          const palette =
            SERVICE_COLOR_MAP[service?.color] || SERVICE_COLOR_MAP.orange;
          if (titleEl) {
            titleEl.style.color = palette.titleColor;
          }
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [services], revertOnUpdate: true },
  );

  return (
    <section
      ref={rootRef}
      className="stacking-services"
      aria-label="Our services"
      data-no-reveal
    >
      <div ref={stageRef} className="stacking-services__stage">
        {services.map((service, index) => {
          const palette =
            SERVICE_COLOR_MAP[service.color] || SERVICE_COLOR_MAP.orange;
          const images = service.images || [];

          return (
            <article
              key={service.index}
              className="stacking-services__panel"
              data-color={service.color}
              style={{
                zIndex: index + 1,
                "--panel-cta-bg": palette.ctaBg,
                "--panel-title-color": palette.titleColor,
              }}
            >
              <div className="stacking-services__inner">
                <div className="stacking-services__heading">
                  <div className="stacking-services__topline">
                    <span>
                      {service.index} / {service.eyebrow}
                    </span>
                  </div>
                  <h2
                    className="stacking-services__title"
                    aria-label={service.title}
                    data-final-color={palette.titleColor}
                  >
                    {service.title}
                  </h2>
                </div>

                <div className="stacking-services__details">
                  <div className="stacking-services__direction">
                    <h3>{service.direction}</h3>
                    <p>{service.summary}</p>
                    <div className="stacking-services__metrics">
                      <div>
                        <span>Timeline</span>
                        <strong>{service.timeline}</strong>
                      </div>
                      <div>
                        <span>Investment</span>
                        <strong>{service.investment}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="stacking-services__list">
                    <h3>{service.listTitle}</h3>
                    <ul>
                      {service.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="stacking-services__visuals">
                  {[0, 1, 2].map((slot) => {
                    const img = images[slot];
                    return (
                      <div
                        className="stacking-services__placeholder"
                        key={slot}
                        aria-hidden={img ? undefined : "true"}
                      >
                        {img && (
                          <Image
                            className="stacking-services__image"
                            src={img.src}
                            alt={img.alt || ""}
                            fill
                            sizes="(max-width: 700px) 50vw, 25vw"
                            loading="eager"
                          />
                        )}
                      </div>
                    );
                  })}
                  <Link className="stacking-services__cta" href="/#contact">
                    <span>{service.cta}</span>
                    <strong>
                      Start Project <b aria-hidden="true">+</b>
                    </strong>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}