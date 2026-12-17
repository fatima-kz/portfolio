'use client';

import { motion } from 'framer-motion';
import { SectionHead } from './About';
import {
  FaReact, FaNodeJs,
  FaGit, FaPython, FaAws,
  FaSearch, FaProjectDiagram, FaStar, FaTasks,
  FaUserTie, FaUsers, FaBrain, FaRobot, FaMicrophone
} from 'react-icons/fa';
import {
  SiNextdotjs, SiTailwindcss, SiMongodb,
  SiExpress, SiChainlink, SiOpencv,
  SiStreamlit, SiNotion, SiTypescript, SiDjango,
  SiDocker, SiPostgresql
} from 'react-icons/si';

type Skill = {
  name: string;
  icon: React.ReactNode;
  color: string;
};

const technicalSkills: Skill[] = [
  { name: 'Next.js', icon: <SiNextdotjs size={20} />, color: 'text-gray-800 dark:text-white' },
  { name: 'React', icon: <FaReact size={20} />, color: 'text-cyan-500 dark:text-cyan-400' },
  { name: 'TypeScript', icon: <SiTypescript size={20} />, color: 'text-blue-600 dark:text-blue-400' },
  { name: 'Node.js', icon: <FaNodeJs size={20} />, color: 'text-green-600 dark:text-green-400' },
  { name: 'Python', icon: <FaPython size={20} />, color: 'text-yellow-600 dark:text-yellow-400' },
  { name: 'Django', icon: <SiDjango size={20} />, color: 'text-green-700 dark:text-green-400' },
  { name: 'Express.js', icon: <SiExpress size={20} />, color: 'text-gray-700 dark:text-gray-300' },
  { name: 'MongoDB', icon: <SiMongodb size={20} />, color: 'text-green-600 dark:text-green-500' },
  { name: 'PostgreSQL', icon: <SiPostgresql size={20} />, color: 'text-blue-600 dark:text-blue-400' },
  { name: 'Tailwind CSS', icon: <SiTailwindcss size={20} />, color: 'text-cyan-600 dark:text-cyan-400' },
  { name: 'LangChain', icon: <SiChainlink size={20} />, color: 'text-purple-600 dark:text-purple-400' },
  { name: 'LangGraph', icon: <FaProjectDiagram size={20} />, color: 'text-rose-600 dark:text-rose-400' },
  { name: 'RAG', icon: <FaSearch size={20} />, color: 'text-yellow-600 dark:text-yellow-400' },
  { name: 'n8n', icon: <FaRobot size={20} />, color: 'text-pink-600 dark:text-pink-400' },
  { name: 'VAPI', icon: <FaMicrophone size={20} />, color: 'text-purple-600 dark:text-purple-400' },
  { name: 'Docker', icon: <SiDocker size={20} />, color: 'text-blue-500 dark:text-blue-400' },
  { name: 'AWS', icon: <FaAws size={20} />, color: 'text-orange-500 dark:text-orange-400' },
  { name: 'Gemini AI', icon: <FaStar size={20} />, color: 'text-indigo-600 dark:text-indigo-400' },
  { name: 'OpenCV', icon: <SiOpencv size={20} />, color: 'text-blue-500 dark:text-blue-400' },
  { name: 'Streamlit', icon: <SiStreamlit size={20} />, color: 'text-pink-600 dark:text-pink-400' },
  { name: 'Git', icon: <FaGit size={20} />, color: 'text-orange-600 dark:text-orange-400' },
];


const nonTechnicalSkills: Skill[] = [
  { name: 'Project Management', icon: <FaTasks size={20} />, color: 'text-blue-600 dark:text-blue-400' },
  { name: 'Notion (Docs + PM)', icon: <SiNotion size={20} />, color: 'text-gray-800 dark:text-white' },
  { name: 'Problem Solving', icon: <FaBrain size={20} />, color: 'text-purple-600 dark:text-purple-400' },
  { name: 'Leadership', icon: <FaUserTie size={20} />, color: 'text-indigo-600 dark:text-indigo-400' },
  { name: 'Teamwork', icon: <FaUsers size={20} />, color: 'text-teal-600 dark:text-teal-400' },
];


const Skills = () => {
  return (
    <section id="skills" className="relative px-5 py-28 sm:px-8">
      <SectionHead label="Tools">The instruments I reach for.</SectionHead>

      <div className="mt-16 space-y-16">
        <SkillCategory title="Technical" skills={technicalSkills} />
        <SkillCategory title="Non technical" skills={nonTechnicalSkills} />
      </div>
    </section>
  );
};

const SkillCategory = ({ title, skills }: { title: string; skills: Skill[] }) => {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_3fr]">
      <p className="label pt-2 !text-[9px] text-ink-muted">{title}</p>
      <div className="grid grid-cols-2 border-l border-t border-rule sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {skills.map((skill, index) => (
          <motion.div
            key={skill.name}
            className="group relative flex h-28 flex-col justify-between border-b border-r border-rule p-4 transition-colors duration-500 hover:bg-ink hover:text-satin"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: (index % 10) * 0.04 }}
          >
            <span className="opacity-60 transition-opacity group-hover:opacity-100">{skill.icon}</span>
            <span className="text-sm font-normal tracking-tight">{skill.name}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Skills;
