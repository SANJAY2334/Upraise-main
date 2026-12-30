import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { navItems } from "../constants";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-obsidian/80 backdrop-blur-xl">
      <div className="container-shell flex h-20 items-center justify-between">
        <Link to="/" className="focus-ring flex items-center gap-3 rounded-sm" aria-label="UPRISE home">
          <img src="/uprise-logo.svg" alt="UPRISE" className="h-11 w-auto" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {navItems.map((item: { label: string; href: string }) => (
            <NavLink
              key={item.label}
              to={item.href}
              end={item.href === "/"}
              className={({ isActive }) =>
                `focus-ring rounded-sm text-sm font-medium transition ${
                  isActive ? "text-gold" : "text-muted hover:text-ink"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/contact"
            className="focus-ring rounded-sm border border-gold/50 px-4 py-2 text-sm font-semibold text-gold transition hover:border-gold hover:bg-gold/10"
          >
            Begin a Mandate
          </Link>
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-4 md:hidden">
          <ThemeToggle />
          <button
            className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-sm border border-border text-ink"
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-surface md:hidden">
          <nav className="container-shell flex flex-col gap-1 py-5" aria-label="Mobile navigation">
            {navItems.map((item: { label: string; href: string }) => (
              <NavLink
                key={item.label}
                to={item.href}
                end={item.href === "/"}
                className={({ isActive }) =>
                  `focus-ring rounded-sm px-3 py-3 text-base font-medium transition ${
                    isActive ? "bg-gold/10 text-gold" : "text-muted hover:bg-surface-hover hover:text-ink"
                  }`
                }
                onClick={() => setOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/contact"
              className="focus-ring mt-2 rounded-sm border border-gold/50 px-3 py-3 text-center text-base font-semibold text-gold transition hover:bg-gold/10"
              onClick={() => setOpen(false)}
            >
              Begin a Mandate
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
