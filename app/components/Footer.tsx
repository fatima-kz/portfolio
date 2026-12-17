'use client';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 bg-black px-5 pb-8 pt-4 text-white/50 sm:px-8">
      <div className="flex flex-col gap-3 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="label !text-[9px]">© {currentYear} Fatima Khalid</p>
        <p className="label !text-[9px]">Some things are clearer from the other side</p>
        <a href="#home" className="label !text-[9px] hover:text-white">
          ↑ Back to the glass
        </a>
      </div>
    </footer>
  );
};

export default Footer;
