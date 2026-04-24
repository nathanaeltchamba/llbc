"use client";

import Link from "next/link";
import { useState } from "react";
import { useTheme } from "./ThemeProvider";
import { useTranslation } from "./LanguageProvider";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { key: "standings", href: "/standings" },
    { key: "schedule", href: "/schedule" },
    { key: "teams", href: "/teams" },
  ];

  return (
    <>
      <nav
        className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-10 h-16 border-b-2 border-[#e8b84b]"
        style={{ background: "var(--bg-nav)" }}
      >
        {/* Logo */}
        <Link href="/" onClick={() => setMenuOpen(false)}>
          <div className="font-black tracking-widest text-[#e8b84b] uppercase">
            <span className="md:hidden text-xl">LLBC</span>
            <span className="hidden md:inline text-2xl">
              Liga Latina{" "}
              <span style={{ color: "var(--text-primary)" }}>Baseball</span>{" "}
              League
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden md:flex gap-8 list-none">
          {navLinks.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                className="uppercase text-sm font-semibold tracking-widest transition-colors hover:text-[#e8b84b]"
                style={{ color: "var(--text-secondary)" }}
              >
                {t(item.key)}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Language toggle */}
          <button
            onClick={toggleLanguage}
            className="cursor-pointer h-9 px-3 flex items-center justify-center rounded-full border transition-colors hover:border-[#e8b84b] text-xs font-bold tracking-wider"
            style={{
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
            aria-label="Toggle language"
          >
            {language === "en" ? "EN" : "ES"}
          </button>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="cursor-pointer w-9 h-9 flex items-center justify-center rounded-full border transition-colors hover:border-[#e8b84b]"
            style={{
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {/* Hamburger — mobile only */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden cursor-pointer w-9 h-9 flex items-center justify-center rounded-full border transition-colors hover:border-[#e8b84b] relative"
            style={{ borderColor: "var(--border-color)" }}
            aria-label="Toggle menu"
          >
            <span
              className="absolute block w-4 h-0.5"
              style={{
                background: "var(--text-secondary)",
                transform: menuOpen ? "rotate(45deg)" : "translateY(-5px)",
                transition: "transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            />
            <span
              className="absolute block w-4 h-0.5"
              style={{
                background: "var(--text-secondary)",
                opacity: menuOpen ? 0 : 1,
                transition: "opacity 200ms ease-out",
              }}
            />
            <span
              className="absolute block w-4 h-0.5"
              style={{
                background: "var(--text-secondary)",
                transform: menuOpen ? "rotate(-45deg)" : "translateY(5px)",
                transition: "transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            />
          </button>
        </div>
      </nav>

      {/* Mobile backdrop */}
      <div
        className="md:hidden fixed inset-0 top-16 z-40 pointer-events-none"
        style={{
          background: "rgba(0, 0, 0, 0.4)",
          backdropFilter: "blur(4px)",
          opacity: menuOpen ? 1 : 0,
          pointerEvents: menuOpen ? "auto" : "none",
          transition: "opacity 300ms ease-out",
        }}
        onClick={() => setMenuOpen(false)}
      />

      {/* Mobile slide-out menu */}
      <div
        className="md:hidden fixed top-16 right-0 bottom-0 z-40 w-64 flex items-center"
        style={{
          background: "var(--bg-secondary)",
          borderLeft: "1px solid var(--border-color)",
          transform: menuOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
          boxShadow: menuOpen ? "-10px 0 40px rgba(0, 0, 0, 0.3)" : "none",
        }}
      >
        <ul className="flex flex-col gap-6 list-none w-full px-8">
          {navLinks.map((item, i) => (
            <li
              key={item.key}
              className="text-center"
              style={{
                opacity: menuOpen ? 1 : 0,
                transform: menuOpen ? "translateX(0)" : "translateX(20px)",
                transition: `opacity 300ms ease-out ${menuOpen ? 200 + i * 80 : 0}ms, transform 300ms cubic-bezier(0.16, 1, 0.3, 1) ${menuOpen ? 200 + i * 80 : 0}ms`,
              }}
            >
              <Link
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block py-2 uppercase text-base font-semibold tracking-widest transition-colors hover:text-[#e8b84b]"
                style={{ color: "var(--text-secondary)" }}
              >
                {t(item.key)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
