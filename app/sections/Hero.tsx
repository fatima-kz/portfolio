'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1] as const;

const lines = ['Good software feels', 'like someone is on', 'the other side.'];

const Hero = () => {
  return (
    <section id="home" className="relative flex min-h-screen flex-col px-5 pt-16 sm:px-8">
      <motion.p
        className="label mt-10 sm:mt-14"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
      >
        Software Developer · AI Engineer · Lahore
      </motion.p>

      <h1 className="display mt-10 max-w-[16ch] text-[13vw] sm:mt-14 sm:text-[9.5vw] lg:text-[7.4vw]">
        {lines.map((line, i) => (
          <span key={line} className="block overflow-hidden pb-[0.08em]">
            <motion.span
              className="block"
              initial={{ y: '105%', filter: 'blur(12px)' }}
              animate={{ y: '0%', filter: 'blur(0px)' }}
              transition={{ duration: 1.2, delay: 0.35 + i * 0.14, ease }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h1>

      <div className="mt-auto flex flex-col gap-10 pb-8 pt-16 lg:flex-row lg:items-end lg:justify-between">
        <motion.p
          className="max-w-[34ch] text-[15px] leading-relaxed text-ink-soft"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9, ease }}
        >
          I&apos;m Fatima, a developer who builds software that feels intuitive and actually helps. Not just
          polished, but purposeful.
        </motion.p>

        <motion.div
          className="flex flex-wrap gap-2"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.05, ease }}
        >
          <Link href="/#projects" className="btn btn-solid">
            View my work
          </Link>
          <a href="/Fatima_Khalid_CV.pdf" download="Fatima_Khalid_CV.pdf" className="btn btn-ghost">
            Download CV
          </a>
          <button
            type="button"
            className="btn btn-signal"
            onClick={() => window.dispatchEvent(new Event('glass:slam'))}
          >
            Do not press
          </button>
        </motion.div>
      </div>

      <motion.div
        className="flex items-center justify-between border-t border-rule py-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.4 }}
      >
        <p className="label !text-[9px] text-ink-muted">
          Move to meet the hand · Press to touch the glass · Scroll to find me
        </p>
        <p className="label hidden !text-[9px] text-ink-muted sm:block">↓ Scroll</p>
      </motion.div>
    </section>
  );
};

export default Hero;
