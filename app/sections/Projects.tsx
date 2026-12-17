'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { SectionHead } from './About';

type Project = {
  id: number;
  title: string;
  description: string;
  image: string;
  tags: string[];
  githubUrl: string;
  liveUrl: string;
};

const projects: Project[] = [
  {
    id: 1,
    title: "Mediease",
    description: "A full-stack healthcare platform for patients and clinics, featuring AI-powered appointment booking, diagnosis support, and a modern interface for managing appointments and prescriptions.",
    image: "/projects/aisc.png",
    tags: ["LangGraph", "Django", "Supabase", "Next.js", "AI Agent"],
    githubUrl: "https://github.com/fatima-kz/Mediease",
    liveUrl: "https://mediease-website-s7bs.vercel.app/"
  },
  {
    id: 2,
    title: "Chameleon",
    description: "A language exchange platform that connects language learners with native speakers for real-time conversation practice.",
    image: "/projects/chameleon11.jpg",
    tags: ["Next.js", "Node.js", "MongoDB", "LiveKit", "Tailwind CSS"],
    githubUrl: "https://github.com/VertoTechnologies/Chameleon",
    liveUrl: ""
  },
  {
    id: 3,
    title: "Quran Chat",
    description: "A premium, minimalist Qur'an companion app that lets users chat with an AI assistant grounded in the Qur'an with citations, reflections, and a calm iOS-style experience.",
    image: "/projects/QuranChat.png",
    tags: ["React Native", "Expo", "TypeScript", "Supabase", "OpenAI"],
    githubUrl: "https://github.com/fatima-kz/quranChat",
    liveUrl: ""
  },
  {
    id: 4,
    title: "Memora",
    description: "An AI-powered memory companion that helps users capture notes, voice, and photos and later query their own past experiences using semantic search.",
    image: "/projects/memora.png",
    tags: ["React Native", "Expo", "Supabase", "pgvector", "AI"],
    githubUrl: "https://github.com/fatima-kz/Memora",
    liveUrl: ""
  },
  {
    id: 5,
    title: "AI Video Editor",
    description: "A video editor that uses AI to automatically edit videos, add effects only through simple user prompts making video creation faster and easier.",
    image: "/projects/cd.jpg",
    tags: ["OpenCV", "Ultralytics", "Gemini API", "Streamlit"],
    githubUrl: "https://github.com/fatima-kz/aiEditor",
    liveUrl: ""
  },
  {
    id: 6,
    title: "Stock Videos Website",
    description: "A platform where users can browse, search, and download high-quality stock videos for personal or commercial use.",
    image: "/projects/video.png",
    tags: ["JavaScript", "HTML", "Express.js", "CSS", "MongoDB", "Render"],
    githubUrl: "https://github.com/fatima-kz/stockSite",
    liveUrl: ""
  },
  {
    id: 7,
    title: "Plot Search",
    description: "A text analysis tool to analyze movie plots and recommend similar movies based on their textual content.",
    image: "/projects/plot-search.jpg",
    tags: ["NLP", "Flask", "Html", "CSS", "TF-IDF", "Pandas"],
    githubUrl: "https://github.com/fatima-kz/PlotSearch2",
    liveUrl: ""
  },
  {
    id: 8,
    title: "School Portal",
    description: "An on-going project in developement and testing. A school management system that allows students, teachers, and administrators to manage school operations efficiently.",
    image: "/projects/little gems (2).png",
    tags: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS"],
    githubUrl: "https://github.com/CUIGirls/next-dashboard-ui",
    liveUrl: ""
  },
  {
    id: 9,
    title: "Space Game",
    description: "Designed and developed a 2D space-themed game using Unity with C#, incorporating custom graphics and gameplay mechanics",
    image: "/projects/space-game.jpg",
    tags: ["Unity", "C#"],
    githubUrl: "https://github.com/fatima-kz/Space-Game",
    liveUrl: ""
  },
  {
    id: 10,
    title: "RAG Nursing Agent",
    description: "An AI-powered assistant that answers nursing-related questions by retrieving information from uploaded PDF documents. Utilizes Retrieval-Augmented Generation (RAG) to provide accurate, context-aware responses to user queries.",
    image: "/projects/nursing.jpg",
    tags: ["RAG", "LangChain", "OpenAI", "Streamlit", "PDF Parsing"],
    githubUrl: "https://github.com/fatima-kz/Med_agent",
    liveUrl: ""
  }
];

const ease = [0.22, 1, 0.36, 1] as const;

const Projects = () => {
  return (
    <section id="projects" className="relative px-5 py-28 sm:px-8">
      <SectionHead label="Selected work">Things I&apos;ve built, from agents to apps.</SectionHead>

      <ul className="mt-16 border-b border-rule">
        {projects.map((project, index) => (
          <ProjectRow key={project.id} project={project} index={index} />
        ))}
      </ul>

      <div className="mt-12 flex justify-end">
        <Link
          href="https://github.com/fatima-kz"
          className="btn btn-ghost"
          target="_blank"
          rel="noopener noreferrer"
        >
          See more on GitHub ↗
        </Link>
      </div>
    </section>
  );
};

const ProjectRow = ({ project, index }: { project: Project; index: number }) => {
  return (
    <motion.li
      className="group grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-4 border-t border-rule py-8 md:grid-cols-[4rem_1.3fr_1.6fr_auto] md:items-start md:gap-8"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8%' }}
      transition={{ duration: 0.9, ease, delay: (index % 3) * 0.06 }}
    >
      <p className="label pt-2 !text-[9px] text-ink-muted">{String(index + 1).padStart(2, '0')}</p>

      <div>
        <h3 className="text-3xl font-light tracking-tight transition-transform duration-500 group-hover:translate-x-2 sm:text-4xl">
          {project.title}
        </h3>
        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1">
          {project.tags.map((tag) => (
            <span key={tag} className="label !text-[9px] text-ink-muted">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="col-start-2 md:col-start-auto">
        <p className="max-w-[52ch] text-sm leading-relaxed text-ink-soft">{project.description}</p>
        <div className="mt-5 flex gap-6">
          {project.githubUrl && (
            <Link href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="label border-b border-transparent pb-1 transition-colors hover:border-ink">
              Source ↗
            </Link>
          )}
          {project.liveUrl && (
            <Link href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="label border-b border-transparent pb-1 transition-colors hover:border-ink">
              Live demo ↗
            </Link>
          )}
        </div>
      </div>

      {/* frosted thumbnail: clears when the row is hovered */}
      <div className="relative col-start-2 aspect-[16/10] w-full max-w-[260px] overflow-hidden md:col-start-auto md:w-[220px]">
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="260px"
          className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
        />
        <div className="absolute inset-0 bg-satin/50 backdrop-blur-md transition-all duration-700 group-hover:bg-transparent group-hover:backdrop-blur-0" />
      </div>
    </motion.li>
  );
};

export default Projects;
