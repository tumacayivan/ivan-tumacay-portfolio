import { motion } from "framer-motion";
import { Menu, X, Lock } from "lucide-react";
import { useState, useEffect } from "react";
import { useActiveSection } from "./dossier/useActiveSection";

const navItems = [
  { label: "Services", href: "#services", code: "SEC-03" },
  { label: "Experience", href: "#experience", code: "SEC-05" },
  { label: "Portfolio", href: "#portfolio", code: "SEC-04" },
  { label: "Education", href: "#education", code: "SEC-02" },
  { label: "Why Me", href: "#why", code: "SEC-06" },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [now, setNow] = useState<string>("");
  const active = useActiveSection();
  const isCurrent = (href: string) => href === `#${active}`;

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const hh = d.getUTCHours().toString().padStart(2, "0");
      const mm = d.getUTCMinutes().toString().padStart(2, "0");
      const ss = d.getUTCSeconds().toString().padStart(2, "0");
      setNow(`${hh}:${mm}:${ss}Z`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      data-navbar
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="diag-stripes h-2" />
      <div className="bg-[hsl(var(--ink-charcoal))] text-[hsl(var(--paper))] font-blackops text-[13px] sm:text-sm tracking-[0.3em] py-1 px-4 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Lock className="w-3 h-3" /> TOP SECRET // EYES ONLY // DOSSIER ACCESS
        </span>
        <span className="hidden sm:inline">SYS-TIME {now}</span>
      </div>

      <div className="bg-paper-cream border-b-2 border-[hsl(var(--ink-charcoal))] paper-grain relative">
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 flex items-center justify-between h-14 sm:h-16 relative">
          <a href="#" className="flex items-center gap-3 group">
            <div className="hidden sm:flex flex-col items-end leading-none border-r-2 border-[hsl(var(--ink-charcoal))] pr-3">
              <span className="font-courier text-[13px] tracking-widest text-ink-brown">FILE NO.</span>
              <span className="font-blackops text-base text-ink">IT-2026</span>
            </div>
            <span className="font-blackops text-xl sm:text-3xl tracking-[0.15em] text-ink uppercase">
              IVAN TUMACAY
            </span>
            <span className="hidden min-[1480px]:inline font-courier text-[13px] tracking-widest text-ink-brown border border-dashed-ink px-2 py-0.5">
              SUBJECT
            </span>
          </a>

          <div className="hidden min-[1240px]:flex items-center min-[1480px]:gap-1">
            {navItems.map((item) => {
              const current = isCurrent(item.href);
              return (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={current ? "location" : undefined}
                  data-spy-label={`GOTO · ${item.code}`}
                  className="group relative px-2 min-[1480px]:px-3 py-2 font-stencil text-sm min-[1480px]:text-base text-ink uppercase tracking-[0.1em] min-[1480px]:tracking-[0.18em] hover:text-ink transition-colors"
                >
                  <span
                    className={`absolute -top-1 left-1/2 -translate-x-1/2 font-courier text-[11px] text-ink-brown transition-opacity ${
                      current ? "opacity-100" : "opacity-60 group-hover:opacity-100"
                    }`}
                  >
                    {item.code}
                  </span>
                  {item.label}
                  {/* Ink rule under the file being read, drawn on hover for the rest */}
                  <span
                    aria-hidden
                    className={`absolute left-2 right-2 min-[1480px]:left-3 min-[1480px]:right-3 bottom-0.5 h-[3px] bg-ink origin-left transition-transform duration-300 ${
                      current ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </a>
              );
            })}
            <a
              href="#contact"
              aria-current={isCurrent("#contact") ? "location" : undefined}
              data-spy-label="ESTABLISH COMMS"
              className={`ml-2 px-4 py-2 border-2 border-[hsl(var(--ink-charcoal))] font-blackops text-sm tracking-[0.18em] uppercase hover:bg-[hsl(var(--paper))] hover:text-ink transition-colors ${
                isCurrent("#contact") ? "bg-[hsl(var(--paper))] text-ink" : "bg-[hsl(var(--ink-charcoal))] text-[hsl(var(--paper))]"
              }`}
            >
              INITIATE CONTACT
            </a>
          </div>

          <div className="min-[1240px]:hidden flex items-center gap-3">
            <button
              className="text-ink border border-ink p-1.5"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="min-[1240px]:hidden border-t-2 border-[hsl(var(--ink-charcoal))] bg-paper-cream"
          >
            <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-5 flex flex-col gap-3">
              {navItems.map((item) => {
                const current = isCurrent(item.href);
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-current={current ? "location" : undefined}
                    className={`flex items-center justify-between font-stencil text-base tracking-[0.18em] uppercase transition-colors border-b border-dashed-ink pb-2 ${
                      current ? "bg-ink text-[hsl(var(--paper))] px-2 pt-2" : "text-ink hover:text-ink"
                    }`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span>{item.label}</span>
                    <span className={`font-courier text-[13px] ${current ? "" : "text-ink-brown"}`}>{item.code}</span>
                  </a>
                );
              })}
              <a
                href="#contact"
                aria-current={isCurrent("#contact") ? "location" : undefined}
                className="mt-2 px-4 py-2.5 border-2 border-[hsl(var(--ink-charcoal))] bg-[hsl(var(--ink-charcoal))] text-[hsl(var(--paper))] font-blackops text-sm tracking-[0.18em] uppercase text-center"
                onClick={() => setMobileOpen(false)}
              >
                INITIATE CONTACT
              </a>
            </div>
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
};

export default Navbar;
