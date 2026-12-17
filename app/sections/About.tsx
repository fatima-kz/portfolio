'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1] as const;

const services = [
  {
    title: 'Full-Stack Development',
    description: 'From frontend to backend with clean, scalable architecture.',
  },
  {
    title: 'AI Integration',
    description: 'Building intelligent, multi-turn AI agents, all with context retention and tool use.',
  },
  {
    title: 'Product Thinking',
    description: 'Designing, iterating, and deploying projects with real users in mind.',
  },
];

export const SectionHead = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid gap-8 border-t border-rule pt-6 lg:grid-cols-[1fr_3fr]">
    <p className="label pt-3">{label}</p>
    <motion.h2
      className="display max-w-[20ch] text-[9vw] sm:text-[6vw] lg:text-[4.2vw]"
      initial={{ opacity: 0, y: 24, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-15%' }}
      transition={{ duration: 1.1, ease }}
    >
      {children}
    </motion.h2>
  </div>
);

const About = () => {
  return (
    <section id="about" className="relative px-5 py-28 sm:px-8">
      <SectionHead label="The developer">Turning ideas into things people actually use.</SectionHead>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_3fr]">
        <motion.div
          className="group relative aspect-[4/5] w-full max-w-xs overflow-hidden"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2 }}
        >
          <Image
            src="/fatima.JPEG"
            alt="Fatima Khalid"
            fill
            sizes="320px"
            className="object-cover grayscale transition duration-[1200ms] group-hover:grayscale-0"
          />
          {/* frosted pane that clears when you lean in */}
          <div className="absolute inset-0 bg-satin/40 backdrop-blur-[10px] transition-all duration-[1200ms] group-hover:bg-transparent group-hover:backdrop-blur-0" />
          <p className="label absolute bottom-3 left-3 !text-[9px] transition-opacity duration-700 group-hover:opacity-0">
            Hover to see clearly
          </p>
        </motion.div>

        <motion.div
          className="grid gap-6 text-[15px] leading-relaxed text-ink-soft md:grid-cols-2"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease, delay: 0.15 }}
        >
          <p>
            I am a fresh graduate in Computer Science and a developer who enjoys building things that are useful,
            practical, and thoughtfully designed. My work sits at the intersection of web development and AI, where I
            like turning ideas into products people can actually use. From full stack web apps to intelligent
            assistants and automation systems, I am most excited by projects that solve real problems in a simple way.
          </p>
          <p>
            Through my projects and experience, I have worked with technologies like Next.js, React, Node.js, Python,
            LangGraph, and modern AI tools. I have built everything from startup style MVPs to AI powered platforms,
            and I am always interested in learning the right tools for the job. What matters most to me is creating
            clean solutions, writing code that scales, and building experiences that feel natural and helpful.
          </p>
        </motion.div>
      </div>

      <div className="mt-24 grid gap-10 md:grid-cols-3 md:gap-8">
        {services.map((s, i) => (
          <motion.div
            key={s.title}
            className="border-t border-rule pt-4"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease, delay: i * 0.12 }}
          >
            <p className="label !text-[9px] text-ink-muted">0{i + 1}</p>
            <h3 className="mt-8 text-2xl font-light tracking-tight">{s.title}</h3>
            <p className="mt-3 max-w-[32ch] text-sm leading-relaxed text-ink-soft">{s.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default About;
