"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Home, Car, Tag, Star, MessageCircle, ChevronRight } from "lucide-react";
import { useLanguage } from "../../public/context/LanguageContext";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const isTh = language === "th";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const links = [
    { label: t.navHome, href: "/#homepage", icon: Home },
    { label: t.navFleet, href: "/#fleet", icon: Car },
    { label: t.navPricing, href: "/#pricing", icon: Tag },
    { label: isTh ? "รีวิว" : "Reviews", href: "/#reviews", icon: Star },
    { label: t.navContact, href: "/#contact", icon: MessageCircle },
  ];

  const containerVariants: Variants = {
    open: { transition: { staggerChildren: 0.06, delayChildren: 0.06 } },
    closed: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
  };

  const linkVariants: Variants = {
    open: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
    closed: { opacity: 0, y: -10, transition: { duration: 0.18, ease: "easeIn" } },
  };

  return (
    <>
      {/* Mobile Click-Outside Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
            className="lg:hidden fixed inset-0 z-40 bg-[#0d5447]/30 backdrop-blur-[2px]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <nav
        className={`navbar transition-all duration-500 ${
          scrolled
            ? "max-lg:!bg-[#1DA58C]/95 max-lg:shadow-[0_8px_24px_rgba(12,86,73,0.22)] lg:bg-black/50 backdrop-blur-xl lg:shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
            : isOpen
              ? "max-lg:!bg-[#1DA58C]/95 max-lg:backdrop-blur-xl max-lg:shadow-[0_8px_24px_rgba(12,86,73,0.18)] bg-transparent"
              : "bg-transparent"
        }`}
      >
        {/* Main Navbar Row */}
        <div className="flex justify-between items-center w-full max-w-[1400px] mx-auto px-6 py-2 md:py-3">

          {/* Brand Logo */}
          <a
            href="/#homepage"
            className="flex items-center group"
          >
            <img
              src="/images/Logo.png"
              alt="Taxi Saver Thailand"
              className="h-8 md:h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-md"
            />
          </a>

          <div className="hidden lg:flex justify-center flex-1">
            <ul className="flex items-center gap-5">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-white/80 hover:text-white px-4 lg:px-3.5 py-2 rounded-lg hover:bg-white/10 transition-all duration-200 font-medium text-sm tracking-wide"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: CTA & Hamburger */}
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="flex bg-white/10 hover:bg-white/15 border border-white/15 p-0.5 rounded-xl gap-0.5 select-none text-[10px] font-bold">
              <button
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                  language === "en"
                    ? "bg-[#1DA58C] text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage("th")}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                  language === "th"
                    ? "bg-[#1DA58C] text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                TH
              </button>
            </div>

            {/* Book now CTA */}
            <a
              href="/booking"
              className="relative overflow-hidden bg-[#3668FF] text-white px-4 py-2 lg:px-4 lg:py-2.5 rounded-xl font-semibold flex items-center gap-1.5 lg:gap-2 text-xs lg:text-sm shadow-lg shadow-blue-600/30 border border-blue-400/30 group transition-all duration-300 hover:shadow-blue-500/50 hover:shadow-xl"
            >
              {/* Shimmer effect */}
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out" />
              <span className="relative">{t.bookNow}</span>
              <svg
                className="w-3.5 h-3.5 lg:w-4 lg:h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                />
              </svg>
            </a>

            {/* Hamburger Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`lg:hidden flex items-center justify-center w-9 h-9 rounded-xl border focus:outline-none transition-all duration-200 active:scale-95 cursor-pointer ${
                isOpen
                  ? "bg-white text-[#1DA58C] border-white shadow-md"
                  : "bg-white/15 hover:bg-white/25 border-white/20 text-white"
              }`}
              aria-label="Toggle menu"
              aria-expanded={isOpen}
            >
              <motion.div
                animate={isOpen ? "open" : "closed"}
                className="flex flex-col justify-center items-center w-5 h-4 gap-[5px]"
              >
                <motion.span
                  variants={{
                    closed: { rotate: 0, y: 0 },
                    open: { rotate: 45, y: 7 },
                  }}
                  transition={{ duration: 0.3 }}
                  className={`w-5 h-0.5 rounded-full origin-center block ${isOpen ? "bg-[#1DA58C]" : "bg-white"}`}
                />
                <motion.span
                  variants={{
                    closed: { opacity: 1, scaleX: 1 },
                    open: { opacity: 0, scaleX: 0 },
                  }}
                  transition={{ duration: 0.2 }}
                  className={`w-5 h-0.5 rounded-full block ${isOpen ? "bg-[#1DA58C]" : "bg-white"}`}
                />
                <motion.span
                  variants={{
                    closed: { rotate: 0, y: 0 },
                    open: { rotate: -45, y: -7 },
                  }}
                  transition={{ duration: 0.3 }}
                  className={`w-5 h-0.5 rounded-full origin-center block ${isOpen ? "bg-[#1DA58C]" : "bg-white"}`}
                />
              </motion.div>
            </button>
          </div>
        </div>

        {/* Bottom Divider */}
        <div className="w-full max-w-[1200px] mx-auto h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent" />

        {/* Mobile Drawer */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="mobile-menu"
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden absolute top-full left-0 right-0 mx-4 mt-3 overflow-hidden z-50 bg-white border border-slate-200/80 rounded-3xl shadow-[0_20px_50px_rgba(12,86,73,0.25)]"
            >
              <motion.ul
                variants={containerVariants}
                initial="closed"
                animate="open"
                exit="closed"
                className="flex flex-col p-3 gap-1"
              >
                {links.map((link) => {
                  const Icon = link.icon;
                  return (
                    <motion.li key={link.label} variants={linkVariants}>
                      <a
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between text-slate-800 hover:text-[#1DA58C] px-3 py-2.5 rounded-2xl hover:bg-[#1DA58C]/[0.07] active:bg-[#1DA58C]/12 transition-all duration-200 group"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="w-10 h-10 rounded-xl bg-[#1DA58C]/10 text-[#1DA58C] group-hover:bg-[#1DA58C] group-hover:text-white group-active:bg-[#1DA58C] group-active:text-white flex items-center justify-center transition-colors duration-200 shrink-0">
                            <Icon className="w-[18px] h-[18px]" strokeWidth={2.2} />
                          </span>
                          <span className={`text-[15px] tracking-wide ${isTh ? "font-semibold" : "font-bold"}`}>
                            {link.label}
                          </span>
                        </div>
                        <ChevronRight
                          className="w-4 h-4 text-slate-300 group-hover:text-[#1DA58C] group-hover:translate-x-0.5 transition-all duration-200 shrink-0"
                          strokeWidth={2.5}
                        />
                      </a>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}

