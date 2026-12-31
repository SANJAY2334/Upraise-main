import { Linkedin, Mail, MapPin, Phone, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { navItems } from "../constants";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-obsidian py-12">
      <div className="container-shell grid gap-8 md:grid-cols-[1.2fr_.6fr_.9fr_.6fr]">
        <div>
          <img src="/uprise-logo.svg" alt="UPRISE" className="h-12 w-auto" />
          <p className="mt-5 max-w-xl text-sm leading-7 text-muted">
            Premium event media, brand advisory, promotion, campaign strategy, and strategic consulting for founders and
            leadership teams.
          </p>
          <p className="mt-4 flex items-start gap-2 text-xs leading-6 text-muted">
            <MapPin size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
            <span>503 A, 5th Floor, 93 Avenue Mall, Kalubai Chowk, Pune - 411013</span>
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Pages</p>
          <div className="mt-4 grid gap-3 text-sm text-muted">
            {navItems.map((item) => (
              <Link key={item.href} className="hover:text-ink" to={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Contact</p>
          <div className="mt-4 grid gap-3 text-sm text-muted">
            <a className="flex items-center gap-3 hover:text-ink" href="mailto:raviganeshan0103@gmail.com">
              <Mail size={16} aria-hidden="true" />
              raviganeshan0103@gmail.com
            </a>
            <a className="flex items-center gap-3 hover:text-ink" href="tel:+919049006990">
              <Phone size={16} aria-hidden="true" />
              +91 90490 06990
            </a>
            <a
              className="flex items-center gap-3 hover:text-ink"
              href="https://wa.me/919049006990"
              target="_blank"
              rel="noreferrer"
            >
              <Send size={16} aria-hidden="true" />
              WhatsApp
            </a>
            <a
              className="flex items-center gap-3 hover:text-ink"
              href="https://www.linkedin.com/company/uprise"
              target="_blank"
              rel="noreferrer"
            >
              <Linkedin size={16} aria-hidden="true" />
              LinkedIn
            </a>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Policies</p>
          <div className="mt-4 grid gap-3 text-sm text-muted">
            <Link className="hover:text-ink" to="/privacy">
              Privacy Policy
            </Link>
            <Link className="hover:text-ink" to="/cookie-policy">
              Cookie Policy
            </Link>
            <Link className="hover:text-ink" to="/terms">
              Terms & Conditions
            </Link>
            <button
              type="button"
              className="w-fit text-left hover:text-ink"
              onClick={() => window.dispatchEvent(new Event("uprise:cookie-settings"))}
            >
              Cookie Settings
            </button>
          </div>
        </div>
      </div>
      <div className="container-shell mt-10 border-t border-border pt-6 text-xs text-muted">
        © {new Date().getFullYear()} UPRISE. All rights reserved.
      </div>
    </footer>
  );
}
