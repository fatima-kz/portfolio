'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'skills', label: 'Tools' },
  { id: 'experience', label: 'Experience' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const ids = ['home', ...LINKS.map((l) => l.id), 'contact'];
    const onScroll = () => {
      const y = window.scrollY + 120;
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) current = id;
      }
      // the contact pane is shorter than the screen, so treat the bottom of the page as contact
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="site-nav fixed inset-x-0 top-0 z-50 border-b border-rule bg-satin/55 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-5 sm:px-8">
        <Link href="/#home" className="label !text-[11px] !tracking-[0.38em]">
          Fatima&nbsp;Khalid
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.id}
              href={`/#${l.id}`}
              className={`label relative py-2 transition-opacity duration-300 ${
                active === l.id ? 'opacity-100' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {l.label}
              <span
                className={`absolute -bottom-0.5 left-0 h-px bg-current transition-all duration-500 ${
                  active === l.id ? 'w-full' : 'w-0'
                }`}
              />
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <a href="/Fatima_Khalid_CV.pdf" download="Fatima_Khalid_CV.pdf" className="label opacity-70 transition-opacity hover:opacity-100">
            ↓ CV
          </a>
          <Link href="/#contact" className="btn btn-ghost !h-9 !px-5">
            Get in touch
          </Link>
        </div>

        <button
          className="label md:hidden"
          onClick={() => setIsOpen((o) => !o)}
          aria-expanded={isOpen}
          aria-label="Toggle menu"
        >
          {isOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {isOpen && (
        <nav className="flex flex-col border-t border-rule px-5 pb-6 pt-2 md:hidden">
          {[...LINKS, { id: 'contact', label: 'Contact' }].map((l) => (
            <Link
              key={l.id}
              href={`/#${l.id}`}
              onClick={() => setIsOpen(false)}
              className="border-b border-rule py-4 text-2xl font-light tracking-tight"
            >
              {l.label}
            </Link>
          ))}
          <a href="/Fatima_Khalid_CV.pdf" download className="label pt-5">
            ↓ Download CV
          </a>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
