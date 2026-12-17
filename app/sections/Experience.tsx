'use client';

import { motion } from 'framer-motion';
import { SectionHead } from './About';

const ease = [0.22, 1, 0.36, 1] as const;

const experiences = [
  {
    title: 'AI Lead',
    company: 'Datasynx',
    location: 'Remote (Contract)',
    period: 'July 2025 - Present',
    description:
      "Currently leading the AI engineering efforts at Datasynx, architecting core AI modules and building scalable workflows for real-world product use. I coordinate development, documentation, and technical planning while helping shape the platform's AI direction.",
    type: 'work',
    skills: ['AI Agents', 'Team Leadership', 'Architecture', 'LangGraph'],
  },
  {
    title: 'AI Automation Assistant',
    company: 'Contract-based',
    location: 'Remote (Contract)',
    period: 'June 2025 - Apr 2026',
    description:
      'Built automation workflows using n8n, integrating tools like Gemini, Airtable, Make, and Google Workspace. Designed scalable AI-driven automations, connecting LLMs with external APIs, databases, and custom business workflows.',
    type: 'work',
    skills: ['n8n', 'Gemini', 'Airtable', 'Make', 'LLM Integration'],
  },
  {
    title: 'Software Engineering Intern',
    company: 'Minas Code — Forge Internship Program',
    location: 'Islamabad, Pakistan',
    period: 'June 2024 - Aug 2024',
    description:
      'Co-founded a simulated start-up and built an MVP end-to-end, winning both the pitch and demo. Gained practical experience in full-stack development, entrepreneurship, and team collaboration.',
    type: 'work',
    skills: ['MERN', 'Next.js', 'LiveKit', 'ShadCN', 'Zustand', 'JWT Auth'],
  },
  {
    title: 'Bachelor of Science in Computer Science',
    company: 'Comsats University Islamabad',
    location: 'Lahore, Pakistan',
    period: '2022 - Present',
    description:
      "Currently pursuing bachelor's degree in Computer Science. My course works include Machine Learning, Computer Vision, Web Technologies, and Parallel Computing. Eager to delve deeper into the field of machine learning to explore its applications.",
    type: 'education',
    skills: ['Machine Learning', 'Computer Vision', 'Web Technologies', 'Parallel Computing'],
  },
];

const Experience = () => {
  return (
    <section id="experience" className="relative px-5 py-28 sm:px-8">
      <SectionHead label="Experience">Where the work has taken me so far.</SectionHead>

      <ol className="mt-16 border-b border-rule">
        {experiences.map((exp, index) => (
          <motion.li
            key={exp.title}
            className="grid gap-4 border-t border-rule py-10 lg:grid-cols-[1fr_1.4fr_1.6fr] lg:gap-10"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-8%' }}
            transition={{ duration: 0.9, ease, delay: index * 0.05 }}
          >
            <div className="space-y-2">
              <p className="label">{exp.period}</p>
              <p className="label !text-[9px] text-ink-muted">
                {exp.type === 'education' ? 'Education' : 'Work'} · {exp.location}
              </p>
            </div>

            <div>
              <h3 className="text-3xl font-light leading-tight tracking-tight">{exp.title}</h3>
              <p className="mt-2 text-sm text-ink-muted">{exp.company}</p>
            </div>

            <div>
              <p className="max-w-[56ch] text-sm leading-relaxed text-ink-soft">{exp.description}</p>
              <div className="mt-5 flex flex-wrap gap-x-3 gap-y-1">
                {exp.skills.map((s) => (
                  <span key={s} className="label !text-[9px] text-ink-muted">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};

export default Experience;
