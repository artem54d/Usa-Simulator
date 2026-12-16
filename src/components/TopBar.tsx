import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { ActiveTab } from '../types/game';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenMenu: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'briefing', label: 'Брифинг' },
  { id: 'congress', label: 'Конгресс' },
  { id: 'map', label: 'Карта США' },
  { id: 'diplomacy', label: 'Дипломатия' },
  { id: 'chronicle', label: 'Хроника' },
];

export function TopBar({ activeTab, onSelectTab, onOpenMenu }: TopBarProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#DDDAD2] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-8 px-5 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('briefing')}
          className="font-serif text-lg font-semibold tracking-[-0.01em] text-[#141820] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B365D]"
        >
          Овальный кабинет
        </button>

        {/* Zone 2: 5 crisp single-line navigation links */}
        <nav aria-label="Разделы управления" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-4 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D] ${
                  active
                    ? 'text-[#141820]'
                    : 'text-[#5A6270] hover:text-[#141820]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1B365D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? 'Закрыть разделы' : 'Открыть разделы'}
            aria-expanded={mobileNavOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#DDDAD2] text-[#141820] md:hidden"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenMenu}
            className="border border-[#1B365D] px-4 py-2 text-xs font-semibold text-[#1B365D] transition-colors duration-150 hover:bg-[#1B365D] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
          >
            Меню
          </button>
        </div>
      </div>

      {mobileNavOpen && (
        <nav
          aria-label="Мобильная навигация"
          className="border-t border-[#DDDAD2] bg-white px-5 py-2 md:hidden"
        >
          <div className="grid grid-cols-2 gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`min-h-[44px] px-3 text-left text-sm font-medium whitespace-nowrap ${
                    active ? 'bg-[#ECEAE3] text-[#141820]' : 'text-[#4A5260]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
