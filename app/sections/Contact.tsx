'use client';

import { useRef } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import ContactForm from '../components/ContactForm';
import HandCrowd from '../components/glass/HandCrowd';

const ease = [0.22, 1, 0.36, 1] as const;

const Contact = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  // The pane goes dark as the hands crowd in…
  const dark = useTransform(scrollYProgress, [0.3, 0.72], [0, 1]);
  const vignette = useTransform(scrollYProgress, [0.05, 0.5], [0, 1]);
  // …the hands sink into the black…
  const crowdFade = useTransform(scrollYProgress, [0.66, 0.82], [1, 0]);
  // …and a voice surfaces on the other side.
  const titleOpacity = useTransform(scrollYProgress, [0.74, 0.92], [0, 1]);
  const titleBlur = useTransform(scrollYProgress, [0.74, 0.95], ['blur(14px)', 'blur(0px)']);
  const titleY = useTransform(scrollYProgress, [0.74, 0.95], [30, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.06, 0.2], [0, 1, 0]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const isDark = p > 0.55;
    if ((document.documentElement.dataset.dark === '1') !== isDark) {
      if (isDark) document.documentElement.dataset.dark = '1';
      else delete document.documentElement.dataset.dark;
    }
  });

  return (
    <>
      {/* Scroll-driven stage: hands press against the glass, the pane goes black */}
      <section ref={ref} aria-hidden className="relative h-[320vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          <motion.div
            className="absolute inset-0"
            style={{
              opacity: vignette,
              background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 100%)',
            }}
          />

          <motion.div className="absolute inset-0" style={{ opacity: crowdFade }}>
            <HandCrowd progress={scrollYProgress} />
          </motion.div>

          <motion.div className="absolute inset-0 bg-black" style={{ opacity: dark }} />

          <motion.p
            className="label absolute bottom-8 left-1/2 w-max -translate-x-1/2 text-ink-muted"
            style={{ opacity: hintOpacity }}
          >
            Keep scrolling · they want to say hello
          </motion.p>

          <motion.div
            className="absolute inset-x-0 bottom-0 px-5 pb-16 text-satin sm:px-8"
            style={{ opacity: titleOpacity, filter: titleBlur, y: titleY }}
          >
            <p className="label mb-6 text-white/60">Contact</p>
            <p className="display max-w-[14ch] text-[13vw] sm:text-[9vw] lg:text-[7vw]">You found me. Say hello.</p>
          </motion.div>
        </div>
      </section>

      {/* The contact pane itself: normal flow, so it works on any screen height */}
      <section id="contact" className="relative bg-black px-5 pb-24 pt-10 text-satin sm:px-8">
        <motion.div
          className="grid gap-12 border-t border-white/15 pt-10 lg:grid-cols-[1fr_1.4fr_1.6fr] lg:gap-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10%' }}
          transition={{ duration: 1, ease }}
        >
          <p className="max-w-[30ch] text-sm leading-relaxed text-white/60">
            I&apos;m available for internships, freelance projects, full-time positions, and consultations.
            Don&apos;t hesitate to reach out.
          </p>

          <div className="space-y-8">
            <ContactLink label="Email" href="mailto:fatimak2816@gmail.com" value="fatimak2816@gmail.com" />
            <ContactLink label="Phone" href="tel:+923097275317" value="+92 309 7275317" />
            <div className="flex gap-6 pt-2">
              <a href="https://github.com/fatima-kz" target="_blank" rel="noopener noreferrer" className="label text-white/70 hover:text-white">
                GitHub ↗
              </a>
              <a href="https://www.linkedin.com/in/fatimakz" target="_blank" rel="noopener noreferrer" className="label text-white/70 hover:text-white">
                LinkedIn ↗
              </a>
            </div>
          </div>

          <ContactForm />
        </motion.div>
      </section>
    </>
  );
};

const ContactLink = ({ label, href, value }: { label: string; href: string; value: string }) => (
  <a href={href} className="group block">
    <p className="label !text-[9px] text-white/50">{label}</p>
    <p className="mt-2 break-all text-xl font-light tracking-tight transition-opacity group-hover:opacity-70 sm:text-2xl">
      {value}
    </p>
  </a>
);

export default Contact;
