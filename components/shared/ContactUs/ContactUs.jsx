"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import trafficLightArtwork from "../../../public/trafficlight.png";
import AnimatedButton from "../AnimatedButton/AnimatedButton";
import "./ContactUs.css";

export default function ContactUs() {
  const pathname = usePathname();
  const showTopline = pathname === "/";
  const eyebrow = pathname === "/contact" ? "/ Contact Us" : pathname === "/about" ? "04 / Contact Us" : pathname === "/services" ? "06 / Contact Us" : "04 / Contact Us";

  return (
    <section id="contact" className="contact">
      <div className="site-shell contact-inner">
        {showTopline && <div className="contact-topline" aria-hidden="true" />}

        <div className="contact-layout">
          <div className="contact-visual">
            <Image src={trafficLightArtwork} alt="What are you waiting for?" />
          </div>

          <div className="contact-content">
            <div>
              <span className="contact-eyebrow">{eyebrow}</span>
              <h2 className="contact-title">
                Let&apos;s Build Something Bold
              </h2>
            </div>

            <div>
              <p className="contact-copy">
                Have a bold idea? Let&apos;s turn it into something
                extraordinary. Tell us where you want to go, and we&apos;ll
                bring the design, motion, and technology to get you there.
                Ready to make your mark? Let&apos;s talk.
              </p>

              <AnimatedButton
                label="Start a project"
                href="/contact"
                variant="accent-on-dark"
                className="contact-cta"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
