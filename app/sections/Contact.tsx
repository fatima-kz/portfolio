'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import ContactForm from '../components/ContactForm';
import HandCrowd from '../components/glass/HandCrowd';

const Contact = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [revealed, setRevealed] = useState(false);

  // The pane goes dark as the hands crowd in…
  const dark = useTransform(scrollYProgress, [0.28, 0.66], [0, 1]);
  const vignette = useTransform(scrollYProgress, [0.05, 0.45], [0, 1]);
  // …the hands sink into the black…
  const crowdFade = useTransform(scrollYProgress, [0.6, 0.74], [1, 0]);
  // …and the contact pane surfaces on the other side.
  const contentOpacity = useTransform(scrollYProgress, [0.66, 0.82], [0, 1]);
  const contentBlur = useTransform(scrollYProgress, [0.66, 0.84], ['blur(14px)', 'blur(0px)']);
  const contentY = useTransform(scrollYProgress, [0.66, 0.86], [40, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.06, 0.2], [0, 1, 0]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const isDark = p > 0.5;
    if ((document.documentElement.dataset.dark === '1') !== isDark) {
      if (isDark) document.documentElement.dataset.dark = '1';
      else delete document.documentElement.dataset.dark;
    }
    setRevealed(p > 0.7);
  });

  return (
    <section id="contact" ref={ref} className="relative h-[400vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* creeping shadow at the edges of the pane */}
        <motion.div
          aria-hidden
          className="absolute inset-0"
          style={{
            opacity: vignette,
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 100%)',
          }}
        />

        <motion.div aria-hidden className="absolute inset-0" style={{ opacity: crowdFade }}>
          <HandCrowd progress={scrollYProgress} />
        </motion.div>

        <motion.div aria-hidden className="absolute inset-0 bg-black" style={{ opacity: dark }} />

        <motion.p
          className="label absolute bottom-8 left-1/2 -translate-x-1/2 text-ink-muted"
          style={{ opacity: hintOpacity }}
        >
          Keep scrolling · they want to say hello
        </motion.p>

        <motion.div
          className="relative z-10 flex h-full flex-col overflow-y-auto px-5 pb-10 pt-24 text-satin sm:px-8"
          style={{
            opacity: contentOpacity,
            filter: contentBlur,
            y: contentY,
            pointerEvents: revealed ? 'auto' : 'none',
          }}
          aria-hidden={!revealed}
        >
          <div className="grid gap-8 border-t border-white/15 pt-6 lg:grid-cols-[1fr_3fr]">
            <p className="label pt-3 text-white/60">Contact</p>
            <h2 className="display max-w-[16ch] text-[11vw] sm:text-[7vw] lg:text-[5.4vw]">
              You found me. Say hello.
            </h2>
          </div>

          <div className="mt-auto grid gap-12 pt-12 lg:grid-cols-[1fr_1.4fr_1.6fr] lg:gap-10">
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
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const ContactLink = ({ label, href, value }: { label: string; href: string; value: string }) => (
  <a href={href} className="group block">
    <p className="label !text-[9px] text-white/50">{label}</p>
    <p className="mt-2 text-xl font-light tracking-tight transition-opacity group-hover:opacity-70 sm:text-2xl">
      {value}
    </p>
  </a>
);

export default Contact;
