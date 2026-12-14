import React, { useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Activity,
  Cpu,
  Network,
  Sliders,
  BarChart3,
  BookOpen,
  Menu,
  X,
  Microscope,
  Layers,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import GuidedTourModal from './GuidedTourModal';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Microscope },
  { to: '/cnn', label: 'CNN Explorer', icon: Layers },
  { to: '/yolo', label: 'YOLO Explorer', icon: Cpu },
  { to: '/rtdetr', label: 'RT-DETR Explorer', icon: Network },
  { to: '/metrics', label: 'Metrics Lab', icon: Sliders },
  { to: '/experiments', label: 'Experiments', icon: BarChart3 },
  { to: '/papers', label: 'Papers', icon: BookOpen },
];

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    try {
      const done = localStorage.getItem('surgical_ai_lab_tour_done');
      if (!done) {
        setTourOpen(true);
      }
    } catch {
      // ignore storage availability errors
    }

    const handleOpenTour = () => setTourOpen(true);
    window.addEventListener('open-lab-tour', handleOpenTour);
    return () => window.removeEventListener('open-lab-tour', handleOpenTour);
  }, []);

  return (
    <div className="min-h-screen bg-lab-grid text-slate-200 flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[#1E2D4A] bg-[#060A13]/92 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-8 h-8 rounded bg-[#10192B] border border-cyan-500/40 flex items-center justify-center text-cyan-400 group-hover:border-cyan-400 transition-colors">
              <Activity className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-wide text-slate-100">
                SURGICAL AI LAB
              </div>
              <div className="text-[11px] text-slate-400 hidden md:block">
                Surgical Instrument Detection Lab
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all border ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.15)]'
                      : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-[#10192B]'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Guided Tour Trigger + Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono border border-[#2C426B] bg-[#0B1220] text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">How to Explore</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-1.5 rounded border border-[#1E2D4A] bg-[#0B1220] text-slate-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav className="lg:hidden border-t border-[#1E2D4A] bg-[#0B1220] px-4 py-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded text-xs font-medium border ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                      : 'text-slate-400 border-[#1E2D4A] bg-[#10192B]'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-5">
        {children}
      </main>

      <footer className="border-t border-[#1E2D4A] bg-[#060A13]/90 py-3 px-4 sm:px-6">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span className="font-medium text-slate-300">
            Surgical AI Lab — Surgical Instrument Detection
          </span>
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span>Project website:</span>
            <a
              href="https://surgical-ai-lab-phi.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 underline underline-offset-2"
            >
              https://surgical-ai-lab-phi.vercel.app/
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>

      <GuidedTourModal isOpen={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
}
