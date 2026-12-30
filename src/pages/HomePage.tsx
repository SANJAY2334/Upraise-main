import { ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { HeroSection, WhoSection, MetricsSection } from "../features/home";
import { Card } from "../shared/components";
import { metrics } from "../shared/constants";
import { applySeo } from "../shared/utils";

const exploreCards = [
  {
    title: "Services",
    description: "Executive advisory, event media, campaign strategy, and brand authority systems.",
    to: "/services"
  },
  {
    title: "Selected Work",
    description: "Case studies, client partners, and measurable outcomes across flagship mandates.",
    to: "/work"
  },
  {
    title: "Founder",
    description: "Leadership profile, career timeline, and strategic philosophy behind UPRISE.",
    to: "/founder"
  },
  {
    title: "Insights",
    description: "Perspectives on brand positioning, launch execution, and executive visibility.",
    to: "/insights"
  }
];

export default function HomePage() {
  useEffect(() => {
    applySeo({});
  }, []);

  return (
    <main id="main-content">
      <HeroSection />
      <WhoSection />
      <MetricsSection metrics={metrics} />

      <section className="border-t border-border bg-obsidian py-24">
        <div className="container-shell">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-gold">Explore UPRISE</p>
              <h2 className="mt-4 font-display text-4xl font-semibold text-ink sm:text-5xl">
                Built for depth, organized by discipline.
              </h2>
            </div>
            <Link
              to="/contact"
              className="focus-ring inline-flex items-center gap-2 text-sm font-semibold text-gold transition hover:text-gold-bright"
            >
              Begin a Mandate <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {exploreCards.map((item) => (
              <Link key={item.to} to={item.to} className="focus-ring group block rounded-sm">
                <Card className="flex h-full flex-col justify-between transition duration-200 group-hover:border-gold/50 group-hover:bg-surface-hover">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-ink">{item.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold transition group-hover:gap-3">
                    Explore <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
