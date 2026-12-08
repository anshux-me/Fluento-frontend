import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Mic, Headphones, User } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';

const TABS = [
  { id: 'home', path: '/', label: 'Home', webLabel: 'Dashboard', Icon: Home },
  { id: 'speak', path: '/pronunciation', label: 'Speak', webLabel: 'Pronunciation', Icon: Mic },
  { id: 'spell', path: '/spelling', label: 'Spell', webLabel: 'Spelling', Icon: Headphones },
  { id: 'profile', path: '/profile', label: 'Profile', webLabel: 'Profile', Icon: User },
];

export function TopBar() {
  const { themeName, setTheme, t } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <header
      className="sticky top-0 z-30 h-[54px] md:h-[68px] backdrop-blur-md border-b shrink-0"
      style={{
        backgroundColor: `${t.bg}EB`,
        borderColor: t.border,
      }}
    >
      <div className="h-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center focus:outline-none shrink-0"
          aria-label="Fluento Home"
        >
          <span
            className="w-8 h-8 md:w-9 md:h-9 rounded-xl flex items-center justify-center font-serif font-semibold text-base md:text-lg text-white shadow-sm"
            style={{ backgroundColor: t.primary }}
          >
            F
          </span>
        </button>

        {/* Center: Desktop Pill Navigation (>= 768px) */}
        <nav
          className="hidden md:flex items-center p-1 rounded-full border gap-1"
          style={{
            backgroundColor: t.card,
            borderColor: t.border,
          }}
          aria-label="Desktop navigation"
        >
          {TABS.map(({ id, path, webLabel, Icon }) => {
            const isActive =
              path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(path);

            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(path)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors"
                style={{
                  backgroundColor: isActive ? t.primary : 'transparent',
                  color: isActive ? '#FFFFFF' : t.muted,
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{webLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Dual-Theme Toggle Pill */}
        <div
          className="flex items-center p-0.5 rounded-full border text-[11px] font-medium shrink-0"
          style={{
            backgroundColor: t.card,
            borderColor: t.border,
          }}
          role="group"
          aria-label="Theme switcher"
        >
          <button
            type="button"
            onClick={() => setTheme('botanical')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors"
            style={{
              backgroundColor: themeName === 'botanical' ? t.bg : 'transparent',
              color: themeName === 'botanical' ? t.text : t.muted,
            }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: '#174B3A' }}
            />
            <span>Botanical</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme('terracotta')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors"
            style={{
              backgroundColor: themeName === 'terracotta' ? t.bg : 'transparent',
              color: themeName === 'terracotta' ? t.text : t.muted,
            }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: '#D95D39' }}
            />
            <span>Terracotta</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTheme();

  return (
    <nav
      className="md:hidden pointer-events-none fixed bottom-4 left-0 right-0 z-30 px-4 flex justify-center"
      aria-label="Primary navigation"
    >
      <div
        className="pointer-events-auto h-[64px] w-full max-w-[380px] px-2 rounded-full border shadow-[0_8px_28px_rgba(0,0,0,0.12)] grid grid-cols-4 items-center gap-1"
        style={{
          backgroundColor: t.card,
          borderColor: t.border,
        }}
      >
        {TABS.map(({ id, path, label, Icon }) => {
          const isActive =
            path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(path);

          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(path)}
              className="h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95"
              style={{
                backgroundColor: isActive ? t.primary : 'transparent',
                color: isActive ? '#FFFFFF' : t.muted,
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={isActive ? 2.2 : 1.8} />
              <span className="text-[11px] font-medium leading-none">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default function Navbar() {
  return <TopBar />;
}
