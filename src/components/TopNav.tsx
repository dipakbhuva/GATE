import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types/dbms';

interface TopNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { id: Exclude<AppView, 'diagnostic'>; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'pyqs', label: 'PYQ Bank' },
  { id: 'notes', label: 'Master Notes' },
  { id: 'practice', label: 'Practice' },
  { id: 'revision', label: 'Revision' },
];

export function TopNav({ activeView, onNavigate }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6EC] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="font-display shrink-0 whitespace-nowrap text-lg font-semibold tracking-tight text-[#0F172A] transition-opacity hover:opacity-80 cursor-pointer"
        >
          GATE DBMS Studio
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors cursor-pointer ${
                  active ? 'text-[#1D4ED8]' : 'text-[#4A5568] hover:text-[#0F172A]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-[#1D4ED8]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (plus mobile menu toggle on small screens) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelect('diagnostic')}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] md:inline-flex cursor-pointer"
          >
            Diagnostic Test
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E6EC] text-[#0F172A] md:hidden cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2E6EC] bg-white px-4 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    active ? 'bg-[#EFF6FF] text-[#1D4ED8]' : 'text-[#0F172A] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelect('diagnostic')}
              className="mt-2 rounded-lg bg-[#1D4ED8] px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Diagnostic Test (15 Qs)
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
